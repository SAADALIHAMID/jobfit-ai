"""Job-finder endpoints (Steps 1-3a).

POST /jobs/search - find jobs for the logged-in user from every source
in parallel, deduped and cached; each job is scored with Saad's ML
model against the user's CV and carries a small "via <source>" credit
with the original apply link (source terms require both).
User credits: a fresh search costs 1 credit, a cache-hit repeat is
free. Free accounts start with 20 credits.
GET /jobs/health  - internal source status (auth-protected).
GET /jobs/go      - legacy apply-link redirect from Step 1.
"""

import asyncio
import hashlib
import logging
import os
import time
import urllib.parse
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.credit import SEARCH_COST, CreditTransaction
from app.models.job_cache import JobSearchCache
from app.models.resume import Resume
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.jobs import JobSearchRequest, JobSearchResponse
from app.services.cv_titles import extract_titles, widen_titles
from app.services.groq_opinion import attach_opinions, groq_configured
from app.services.job_sources import dedupe_jobs, search_all_sources, source_health

logger = logging.getLogger("jobfit.jobs")

router = APIRouter(prefix="/jobs", tags=["Jobs"])

CACHE_TTL_HOURS = float(os.getenv("JOB_CACHE_TTL_HOURS", "6"))
RATE_LIMIT_PER_MINUTE = 5
# Score at most this many relevance-ranked jobs per search; the ML
# model + TF-IDF per job is fast, but there is no need to score hundreds.
MAX_SCORED = 60

# In-memory sliding window per user. Fine for one Render instance;
# move to Redis/DB if the backend ever scales out.
_hits = defaultdict(deque)


def _rate_limit(user_id: int):
    now = time.monotonic()
    window = _hits[user_id]
    while window and now - window[0] > 60:
        window.popleft()
    if len(window) >= RATE_LIMIT_PER_MINUTE:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many searches. Please wait a minute and try again.",
        )
    window.append(now)


def _latest_resume(db: Session, user_id: int) -> Resume | None:
    return (db.query(Resume)
            .filter(Resume.user_id == user_id)
            .order_by(Resume.id.desc())
            .first())


def _derive_queries(resume: Resume | None) -> list[str]:
    """Search queries from the role titles written in the user's CV.

    Saad's logic: if the CV says "AI Engineer" / "Python Developer",
    search those titles - employers write postings by title, and a
    skills-string query returned 0 jobs for Lahore. Falls back to a
    skills query only when no title can be read or inferred.
    """
    if not resume:
        return []
    # Imported here so the ML models load only when actually needed.
    from app.services.analysis_service import extract_skills

    skills = extract_skills(resume.extracted_text)
    titles = extract_titles(resume.extracted_text, skills)
    if titles:
        return titles
    if skills:
        return [" ".join(skills[:3])]
    return []


def _cache_key(query: str, location: str | None, remote: bool) -> str:
    # v6: CV-title derived queries; older cached results must not be
    # served for the new search shape.
    raw = f"v6|{query.strip().lower()}|{(location or '').strip().lower()}|{remote}"
    return hashlib.sha256(raw.encode()).hexdigest()


def _score_jobs(jobs: list, resume: Resume | None, limit: int) -> list:
    """Score each job with Saad's ML model against the user's CV,
    best match first. Without a CV, jobs keep relevance order and
    score stays None."""
    page = [dict(job) for job in jobs[:MAX_SCORED]]
    if resume:
        from app.services.analysis_service import analyze

        for job in page:
            result = analyze(
                resume.extracted_text,
                f"{job['title']}\n{job.get('description') or ''}",
            )
            job["score"] = result["score"]
            job["label"] = result["label"]
            job["matched_skills"] = result["matched_skills"]
            job["missing_skills"] = result["missing_skills"]
        page.sort(key=lambda j: j["score"], reverse=True)
    return page[:limit]


@router.get("/go")
def go_to_listing(u: str):
    """Legacy apply-link redirect from Step 1. Only http(s) targets
    are honoured. New responses carry the original link directly."""
    parsed = urllib.parse.urlparse(u)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                            detail="Invalid apply link.")
    return RedirectResponse(url=u, status_code=302)


@router.post("/search", response_model=JobSearchResponse)
async def search_jobs(
    payload: JobSearchRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _rate_limit(current_user.id)

    resume = _latest_resume(db, current_user.id)
    typed = (payload.query or "").strip()
    derived = not typed
    queries = [typed] if typed else _derive_queries(resume)
    if not queries:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Upload your CV first, or tell us which job you are looking for.",
        )
    location = (payload.location or "").strip() or None
    now = datetime.now(timezone.utc)
    balance = current_user.credits or 0

    async def fetch(query, place):
        """One query through cache + sources. Returns (jobs, was_cached)."""
        key = _cache_key(query, place, payload.remote)
        row = (db.query(JobSearchCache)
               .filter(JobSearchCache.cache_key == key)
               .first())
        if row and row.expires_at and _aware(row.expires_at) > now:
            return list(row.results or []), True
        jobs, counts = await search_all_sources(query, place, payload.remote)
        logger.info("job search user=%s query=%r location=%r remote=%s "
                    "per-source=%s total=%d",
                    current_user.id, query, place, payload.remote,
                    counts, len(jobs))
        expires = now + timedelta(hours=CACHE_TTL_HOURS)
        if row:
            row.results = jobs
            row.created_at = now
            row.expires_at = expires
        else:
            db.add(JobSearchCache(cache_key=key, query=query, location=place,
                                  remote=payload.remote, results=jobs,
                                  created_at=now, expires_at=expires))
        db.flush()
        return jobs, False

    async def run_queries(query_list, place):
        results = await asyncio.gather(
            *(fetch(q, place) for q in query_list))
        merged = dedupe_jobs([job for jobs, _ in results for job in jobs])
        return merged, all(was_cached for _, was_cached in results)

    # Credit check needs to know if this will hit the network, so
    # check cache presence without fetching.
    def all_cached(query_list, place):
        for q in query_list:
            row = (db.query(JobSearchCache)
                   .filter(JobSearchCache.cache_key
                           == _cache_key(q, place, payload.remote))
                   .first())
            if not (row and row.expires_at and _aware(row.expires_at) > now):
                return False
        return True

    if balance < SEARCH_COST and not all_cached(queries, location):
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="You are out of credits. Paid plans with more credits are coming soon.",
        )

    searched_for = list(queries)
    jobs, was_cached = await run_queries(queries, location)

    # Auto-widen once when a CV-derived city search is thin: broader
    # titles first, then the same titles Pakistan-wide. The user
    # still pays at most 1 credit for the whole search.
    if derived and len(jobs) < 5 and not payload.remote:
        extra = [t for t in widen_titles(queries) if t not in searched_for]
        if extra:
            more, extra_cached = await run_queries(extra, location)
            searched_for += extra
            jobs = dedupe_jobs(jobs + more)
            was_cached = was_cached and extra_cached
        if len(jobs) < 5 and location and location.lower() != "pakistan":
            more, extra_cached = await run_queries(queries, "Pakistan")
            jobs = dedupe_jobs(jobs + more)
            was_cached = was_cached and extra_cached

    # Charge 1 credit total, only for a fresh search that found jobs.
    charged = 0
    if jobs and not was_cached:
        charged = SEARCH_COST
        current_user.credits = balance - charged
        db.add(CreditTransaction(
            user_id=current_user.id,
            amount=-charged,
            reason="job_search",
            balance_after=current_user.credits,
        ))
        message = f"1 credit used. {current_user.credits} credits left."
    elif jobs:
        message = "Repeat search — no credit charged."
    else:
        message = "No jobs found this time — no credit charged."
    db.commit()

    page = _score_jobs(jobs, resume, payload.limit)
    # Groq second opinion on the top scored jobs (Step 3a). Optional
    # and cached; the ML score/order above never changes. Run in a
    # thread because the Groq call is blocking urllib.
    if page and resume:
        await asyncio.to_thread(attach_opinions, db, page, resume)
    return {"query": ", ".join(searched_for),
            "searched_for": searched_for,
            "derived_from_cv": derived,
            "location": location, "remote": payload.remote,
            "count": len(page), "cached": was_cached,
            "credits_charged": charged,
            "credits_balance": current_user.credits or 0,
            "message": message, "jobs": page}


def _aware(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


@router.get("/health")
def jobs_health(current_user: User = Depends(get_current_user)):
    return {"sources": source_health(),
            "groq_second_opinion": {"configured": groq_configured()}}
