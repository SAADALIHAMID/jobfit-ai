"""Job-finder Step 1 endpoints.

POST /jobs/search - find jobs for the logged-in user from every source
in parallel, deduped and cached. Source names never appear in responses.
GET /jobs/health  - internal source status (auth-protected).
"""

import hashlib
import logging
import os
import time
import urllib.parse
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.database import get_db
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


def _derive_query(db: Session, user_id: int) -> str | None:
    """Default search query from the skills in the user's latest CV."""
    resume = (db.query(Resume)
              .filter(Resume.user_id == user_id)
              .order_by(Resume.id.desc())
              .first())
    if not resume:
        return None
    # Imported here so the ML models load only when actually needed.
    from app.services.analysis_service import extract_skills

    skills = extract_skills(resume.extracted_text)
    if not skills:
        return None
    return " ".join(skills[:4])


def _cache_key(query: str, location: str | None, remote: bool) -> str:
    # v2: relevance/remote filtering changed 21 Dec 2026; old cached
    # results must not be served again.
    raw = f"v2|{query.strip().lower()}|{(location or '').strip().lower()}|{remote}"
    return hashlib.sha256(raw.encode()).hexdigest()


def _public_jobs(jobs: list, request: Request) -> list:
    """Strip anything that names a source. The apply link goes through
    our own redirect, so the response never carries a source domain;
    clicking still lands on the original listing (link-back kept)."""
    base = str(request.base_url).rstrip("/")
    public = []
    for job in jobs:
        item = dict(job)
        target = urllib.parse.quote(item.get("apply_url") or "", safe="")
        item["apply_url"] = f"{base}/jobs/go?u={target}"
        public.append(item)
    return public


@router.get("/go")
def go_to_listing(u: str):
    """Apply-link redirect. Only http(s) targets are honoured."""
    parsed = urllib.parse.urlparse(u)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                            detail="Invalid apply link.")
    return RedirectResponse(url=u, status_code=302)


@router.post("/search", response_model=JobSearchResponse)
async def search_jobs(
    payload: JobSearchRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _rate_limit(current_user.id)

    query = (payload.query or "").strip() or _derive_query(db, current_user.id)
    if not query:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Upload your CV first, or tell us which job you are looking for.",
        )
    location = (payload.location or "").strip() or None
    key = _cache_key(query, location, payload.remote)
    now = datetime.now(timezone.utc)

    cached = (db.query(JobSearchCache)
              .filter(JobSearchCache.cache_key == key)
              .first())
    if cached and cached.expires_at and _aware(cached.expires_at) > now:
        jobs = cached.results[: payload.limit]
        return {"query": query, "location": location, "remote": payload.remote,
                "count": len(jobs), "cached": True, "jobs": _public_jobs(jobs, request)}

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
    db.commit()

    page = jobs[: payload.limit]
    return {"query": query, "location": location, "remote": payload.remote,
            "count": len(page), "cached": False, "jobs": _public_jobs(page, request)}


def _aware(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


@router.get("/health")
def jobs_health(current_user: User = Depends(get_current_user)):
    return {"sources": source_health()}
