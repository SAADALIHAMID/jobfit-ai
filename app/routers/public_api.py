"""JobFit AI public API (v1) + API-key management.

Saad's design (22 Dec 2026): every user gets their own API key, like
the keys he got from JSearch/Groq, and can use it anywhere. We manage
the limits: free 50 requests/day, weekly plan 500/day for 7 days,
monthly plan 2000/day for 30 days, plus 60/minute per key. Jobs come
with the small "via <source>" credit and the original apply link
(source terms require both). API requests count against plan limits
only, not website credits.

Management (JWT, website):  POST/GET /api-keys, DELETE /api-keys/{id}
Public (X-API-Key header):  POST /api/v1/jobs
                            POST /api/v1/analyze
                            GET  /api/v1/usage
"""

import asyncio
import hashlib
import logging
import os
import secrets
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.api_key import KEY_PREFIX, PER_MINUTE_LIMIT, PLANS, ApiKey, ApiUsageLog
from app.models.job_cache import JobSearchCache
from app.models.user import User
from app.routers.auth import get_current_user
from app.services.job_sources import dedupe_jobs, search_all_sources

logger = logging.getLogger("jobfit.public_api")

keys_router = APIRouter(prefix="/api-keys", tags=["API keys"])
public_router = APIRouter(prefix="/api/v1", tags=["Public API"])

CACHE_TTL_HOURS = float(os.getenv("JOB_CACHE_TTL_HOURS", "6"))
MAX_KEYS_PER_USER = 5
MAX_SCORED = 60

# In-memory per-minute window per key. Fine for one Render instance.
_minute_hits = defaultdict(deque)


def _now():
    return datetime.now(timezone.utc)


def _aware(value):
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def _hash_key(raw: str) -> str:
    return hashlib.sha256(raw.encode()).hexdigest()


def _usage_today(db: Session, key_id: int) -> int:
    start = _now().replace(hour=0, minute=0, second=0, microsecond=0)
    return (db.query(ApiUsageLog)
            .filter(ApiUsageLog.api_key_id == key_id,
                    ApiUsageLog.created_at >= start,
                    ApiUsageLog.status_code < 429)
            .count())


def _key_out(db: Session, key: ApiKey) -> dict:
    return {
        "id": key.id,
        "name": key.name,
        "key_prefix": key.key_prefix,
        "plan": key.plan,
        "daily_limit": key.daily_limit,
        "requests_today": _usage_today(db, key.id),
        "expires_at": key.expires_at.isoformat() if key.expires_at else None,
        "revoked": key.revoked_at is not None,
        "last_used_at": key.last_used_at.isoformat() if key.last_used_at else None,
        "created_at": key.created_at.isoformat() if key.created_at else None,
    }


# ---------------------------------------------------------------- keys

class CreateKeyRequest(BaseModel):
    name: str = Field(default="My API key", max_length=80)


@keys_router.post("", status_code=status.HTTP_201_CREATED)
def create_key(payload: CreateKeyRequest,
               current_user: User = Depends(get_current_user),
               db: Session = Depends(get_db)):
    active = (db.query(ApiKey)
              .filter(ApiKey.user_id == current_user.id,
                      ApiKey.revoked_at.is_(None))
              .count())
    if active >= MAX_KEYS_PER_USER:
        raise HTTPException(
            status_code=400,
            detail=f"You can have at most {MAX_KEYS_PER_USER} active API keys. "
                   "Revoke one first.")
    raw = KEY_PREFIX + secrets.token_urlsafe(32)
    key = ApiKey(
        user_id=current_user.id,
        name=(payload.name or "My API key").strip() or "My API key",
        key_prefix=raw[:len(KEY_PREFIX) + 8],
        key_hash=_hash_key(raw),
        plan="free",
    )
    db.add(key)
    db.commit()
    db.refresh(key)
    logger.info("api key created user=%s key_id=%s prefix=%s",
                current_user.id, key.id, key.key_prefix)
    # The full key is returned exactly once, here. Only its hash is kept.
    return {**_key_out(db, key), "api_key": raw,
            "message": "Copy your API key now. For security it will not be shown again."}


@keys_router.get("")
def list_keys(current_user: User = Depends(get_current_user),
              db: Session = Depends(get_db)):
    keys = (db.query(ApiKey)
            .filter(ApiKey.user_id == current_user.id)
            .order_by(ApiKey.id.desc())
            .all())
    return {"keys": [_key_out(db, k) for k in keys],
            "plans": {name: {"daily_limit": p["daily_limit"],
                             "valid_days": p["valid_days"]}
                      for name, p in PLANS.items()}}


@keys_router.delete("/{key_id}")
def revoke_key(key_id: int,
               current_user: User = Depends(get_current_user),
               db: Session = Depends(get_db)):
    key = (db.query(ApiKey)
           .filter(ApiKey.id == key_id, ApiKey.user_id == current_user.id)
           .first())
    if not key:
        raise HTTPException(status_code=404, detail="API key not found.")
    if key.revoked_at is None:
        key.revoked_at = _now()
        db.commit()
    return {"id": key.id, "revoked": True,
            "message": "This API key has been revoked and no longer works."}


# ------------------------------------------------------------- public

def _check_limits(db: Session, key: ApiKey):
    now = time.monotonic()
    window = _minute_hits[key.id]
    while window and now - window[0] > 60:
        window.popleft()
    if len(window) >= PER_MINUTE_LIMIT:
        raise HTTPException(status_code=429, detail={
            "error": "rate_limit_exceeded",
            "message": f"Too many requests. Limit is {PER_MINUTE_LIMIT} per minute.",
            "limit_per_minute": PER_MINUTE_LIMIT,
        })
    used = _usage_today(db, key.id)
    if used >= key.daily_limit:
        raise HTTPException(status_code=429, detail={
            "error": "daily_limit_exceeded",
            "message": f"Daily limit reached for the {key.plan} plan. "
                       "It resets at midnight UTC, or upgrade your plan.",
            "plan": key.plan,
            "daily_limit": key.daily_limit,
            "requests_today": used,
        })
    window.append(now)


async def require_api_key(request: Request,
                          x_api_key: str | None = Header(default=None),
                          db: Session = Depends(get_db)):
    """Authenticate + limit + log every public API request."""
    if not x_api_key:
        raise HTTPException(status_code=401, detail={
            "error": "missing_api_key",
            "message": "Send your API key in the X-API-Key header."})
    key = (db.query(ApiKey)
           .filter(ApiKey.key_hash == _hash_key(x_api_key.strip()))
           .first())
    if not key or key.revoked_at is not None:
        raise HTTPException(status_code=401, detail={
            "error": "invalid_api_key",
            "message": "This API key is invalid or has been revoked."})
    if key.expires_at and _aware(key.expires_at) <= _now():
        raise HTTPException(status_code=403, detail={
            "error": "api_key_expired",
            "message": f"Your {key.plan} API key expired on "
                       f"{_aware(key.expires_at).date().isoformat()}. "
                       "Create a new key or renew your plan."})
    endpoint = f"{request.method} {request.url.path}"
    try:
        _check_limits(db, key)
    except HTTPException as exc:
        db.add(ApiUsageLog(api_key_id=key.id, endpoint=endpoint,
                           status_code=exc.status_code))
        db.commit()
        raise
    key.last_used_at = _now()
    try:
        yield key
    except HTTPException as exc:
        db.add(ApiUsageLog(api_key_id=key.id, endpoint=endpoint,
                           status_code=exc.status_code))
        db.commit()
        raise
    db.add(ApiUsageLog(api_key_id=key.id, endpoint=endpoint, status_code=200))
    db.commit()


class PublicJobsRequest(BaseModel):
    keywords: str | None = Field(default=None, max_length=200)
    titles: list[str] | None = Field(default=None, max_length=3)
    skills: list[str] | None = Field(default=None, max_length=50)
    location: str | None = Field(default=None, max_length=120)
    remote: bool = False
    limit: int = Field(default=30, ge=1, le=100)
    # Optional: send CV text (or skills above) to get ML scores.
    cv_text: str | None = Field(default=None, max_length=50000)


class PublicAnalyzeRequest(BaseModel):
    cv_text: str | None = Field(default=None, max_length=50000)
    skills: list[str] | None = Field(default=None, max_length=50)
    job_description: str = Field(..., min_length=20, max_length=50000)


def _cache_key(query: str, location: str | None, remote: bool) -> str:
    # Same v6 shape as the website search so both share one cache and
    # external calls rarely burn JSearch/Jooble quota.
    raw = f"v6|{query.strip().lower()}|{(location or '').strip().lower()}|{remote}"
    return hashlib.sha256(raw.encode()).hexdigest()


@public_router.post("/jobs")
async def public_jobs(payload: PublicJobsRequest,
                      key: ApiKey = Depends(require_api_key),
                      db: Session = Depends(get_db)):
    queries = []
    if payload.keywords and payload.keywords.strip():
        queries = [payload.keywords.strip()]
    elif payload.titles:
        queries = [t.strip() for t in payload.titles if t and t.strip()][:3]
    elif payload.skills:
        queries = [" ".join(payload.skills[:3])]
    if not queries:
        raise HTTPException(status_code=400, detail={
            "error": "missing_query",
            "message": "Send keywords, titles, or skills so we know which jobs to find."})
    location = (payload.location or "").strip() or None
    now = _now()

    async def fetch(query):
        cache_key = _cache_key(query, location, payload.remote)
        row = (db.query(JobSearchCache)
               .filter(JobSearchCache.cache_key == cache_key)
               .first())
        if row and row.expires_at and _aware(row.expires_at) > now:
            return list(row.results or []), True
        jobs, counts = await search_all_sources(query, location, payload.remote)
        logger.info("public api jobs key_id=%s query=%r location=%r per-source=%s",
                    key.id, query, location, counts)
        expires = now + timedelta(hours=CACHE_TTL_HOURS)
        if row:
            row.results, row.created_at, row.expires_at = jobs, now, expires
        else:
            db.add(JobSearchCache(cache_key=cache_key, query=query,
                                  location=location, remote=payload.remote,
                                  results=jobs, created_at=now,
                                  expires_at=expires))
        db.flush()
        return jobs, False

    results = await asyncio.gather(*(fetch(q) for q in queries))
    jobs = dedupe_jobs([job for batch, _ in results for job in batch])
    cached = all(was_cached for _, was_cached in results)

    cv_text = (payload.cv_text or "").strip()
    if not cv_text and payload.skills:
        cv_text = "Skills: " + ", ".join(payload.skills)
    page = [dict(job) for job in jobs[:MAX_SCORED]]
    if cv_text:
        from app.services.analysis_service import analyze

        for job in page:
            result = analyze(cv_text,
                             f"{job['title']}\n{job.get('description') or ''}")
            job["score"] = result["score"]
            job["label"] = result["label"]
            job["matched_skills"] = result["matched_skills"]
            job["missing_skills"] = result["missing_skills"]
        page.sort(key=lambda j: j["score"], reverse=True)
    page = page[:payload.limit]
    for job in page:
        job.setdefault("score", None)
        job.setdefault("label", None)
        job.setdefault("matched_skills", [])
        job.setdefault("missing_skills", [])
    return {"searched_for": queries, "location": location,
            "remote": payload.remote, "count": len(page),
            "cached": cached, "jobs": page}


@public_router.post("/analyze")
def public_analyze(payload: PublicAnalyzeRequest,
                   key: ApiKey = Depends(require_api_key)):
    cv_text = (payload.cv_text or "").strip()
    if not cv_text and payload.skills:
        cv_text = "Skills: " + ", ".join(payload.skills)
    if not cv_text:
        raise HTTPException(status_code=400, detail={
            "error": "missing_cv",
            "message": "Send cv_text or skills, plus the job_description."})
    from app.services.analysis_service import analyze

    result = analyze(cv_text, payload.job_description)
    return {"score": result["score"], "label": result["label"],
            "matched_skills": result["matched_skills"],
            "missing_skills": result["missing_skills"],
            "extra_skills": result["extra_skills"]}


@public_router.get("/usage")
def public_usage(key: ApiKey = Depends(require_api_key),
                 db: Session = Depends(get_db)):
    # +1: this usage request itself is logged right after responding.
    used = _usage_today(db, key.id) + 1
    return {"plan": key.plan,
            "daily_limit": key.daily_limit,
            "requests_today": used,
            "requests_remaining_today": max(0, key.daily_limit - used),
            "limit_per_minute": PER_MINUTE_LIMIT,
            "expires_at": key.expires_at.isoformat() if key.expires_at else None,
            "key_prefix": key.key_prefix}
