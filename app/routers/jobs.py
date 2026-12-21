"""Job-finder endpoints (Steps 1-2).

POST /jobs/search - find jobs for the logged-in user from every source
in parallel, deduped and cached; each job is scored with Saad's ML
model against the user's CV and carries a small "via <source>" credit
with the original apply link (source terms require both).
User credits: a fresh search costs 1 credit, a cache-hit repeat is
free. Free accounts start with 20 credits.
GET /jobs/health  - internal source status (auth-protected).
GET /jobs/go      - legacy apply-link redirect from Step 1.
"""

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
from app.services.job_sources import search_all_sources, source_health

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


def _derive_query(resume: Resume | None) -> str | None:
    """Default search query from the skills in the user's latest CV."""
    if not resume:
        return None
    # Imported here so the ML models load only when actually needed.
    from app.services.analysis_service import extract_skills

    skills = extract_skills(resume.extracted_text)
    if not skills:
        return None
    return " ".join(skills[:4])


def _cache_key(query: str, location: str | None, remote: bool) -> str:
    # v4: JSearch v2 endpoint + remote dedupe; older cached results
    # (no Pakistan jobs, repeated remote roles) must not be served.
    raw = f"v4|{query.strip().lower()}|{(location or '').strip().lower()}|{remote}"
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
    query = (payload.query or "").strip() or _derive_query(resume)
    if not query:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Upload your CV first, or tell us which job you are looking for.",
        )
    location = (payload.location or "").strip() or None
    key = _cache_key(query, location, payload.remote)
    now = datetime.now(timezone.utc)
    balance = current_user.credits or 0

    cached = (db.query(JobSearchCache)
              .filter(JobSearchCache.cache_key == key)
              .first())
    if cached and cached.expires_at and _aware(cached.expires_at) > now:
        jobs = _score_jobs(cached.results, resume, payload.limit)
        return {"query": query, "location": location, "remote": payload.remote,
                "count": len(jobs), "cached": True,
                "credits_charged": 0, "credits_balance": balance,
                "message": "Repeat search — no credit charged.",
                "jobs": jobs}

    if balance < SEARCH_COST:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="You are out of credits. Paid plans with more credits are coming soon.",
        )

    jobs, counts = await search_all_sources(query, location, payload.remote)
    logger.info("job search user=%s query=%r location=%r remote=%s "
                "per-source=%s total=%d",
                current_user.id, query, location, payload.remote, counts, len(jobs))

    expires = now + timedelta(hours=CACHE_TTL_HOURS)
    if cached:
        cached.results = jobs
        cached.created_at = now
        cached.expires_at = expires
    else:
        db.add(JobSearchCache(cache_key=key, query=query, location=location,
                              remote=payload.remote, results=jobs,
                              created_at=now, expires_at=expires))

    # Charge only when the search actually found jobs.
    charged = 0
    message = None
    if jobs:
        charged = SEARCH_COST
        current_user.credits = balance - charged
        db.add(CreditTransaction(
            user_id=current_user.id,
            amount=-charged,
            reason="job_search",
            balance_after=current_user.credits,
        ))
        message = f"1 credit used. {current_user.credits} credits left."
    else:
        message = "No jobs found this time — no credit charged."
    db.commit()

    page = _score_jobs(jobs, resume, payload.limit)
    return {"query": query, "location": location, "remote": payload.remote,
            "count": len(page), "cached": False,
            "credits_charged": charged,
            "credits_balance": current_user.credits or 0,
            "message": message, "jobs": page}


def _aware(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


@router.get("/health")
def jobs_health(current_user: User = Depends(get_current_user)):
    return {"sources": source_health()}
