"""Groq second opinion on the top scored jobs (Step 3a).

Saad's settled rule: the core match score always comes from his own
ML model. Groq only adds a short explanation on the top jobs - why
the job fits the CV and what is missing, 2-3 lines of professional
English. It never changes the score, the label or the order.

- Key is backend-only, read from env GROQ_API_KEY. No key -> no
  opinions, jobs return exactly as before (graceful degradation).
- Only the top TOP_N scored jobs per search get an opinion, fetched
  in ONE batched Groq call, and opinions are cached per CV+job in
  the opinion_cache table so repeat searches never re-call Groq.
- Model: GROQ_MODEL env wins; otherwise try current fast models in
  order and remember the first one the account accepts.
  NOTE: llama-3.1-8b-instant does NOT exist on Saad's Groq account
  (DocuMind lesson, Dec 2026) - never add it here.
- Stdlib only (urllib), like job_sources.py.
"""

import hashlib
import json
import logging
import os
import re
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

logger = logging.getLogger("jobfit.groq")

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
TOP_N = 5
TIMEOUT_SECONDS = 25
CACHE_TTL_DAYS = 7
MAX_OPINION_CHARS = 420

_MODEL_CANDIDATES = [
    "llama-3.3-70b-versatile",
    "openai/gpt-oss-20b",
    "qwen/qwen3-32b",
    "meta-llama/llama-4-scout-17b-16e-instruct",
]
_working_model = None  # remembered after first success in this process


def groq_configured() -> bool:
    return bool(os.getenv("GROQ_API_KEY"))


def _models_to_try() -> list:
    env_model = (os.getenv("GROQ_MODEL") or "").strip()
    models = []
    for model in [env_model, _working_model, *_MODEL_CANDIDATES]:
        if model and model not in models:
            models.append(model)
    return models


def _opinion_key(cv_text: str, job: dict) -> str:
    cv_hash = hashlib.sha256(cv_text.encode()).hexdigest()
    identity = "|".join([
        (job.get("title") or "").strip().lower(),
        (job.get("company") or "").strip().lower(),
        (job.get("apply_url") or "").strip().lower(),
    ])
    return hashlib.sha256(f"v1|{cv_hash}|{identity}".encode()).hexdigest()


def _post_groq(api_key: str, model: str, messages: list) -> dict:
    body = json.dumps({
        "model": model,
        "messages": messages,
        "temperature": 0.3,
        "max_tokens": 900,
        "response_format": {"type": "json_object"},
    }).encode()
    request = urllib.request.Request(
        GROQ_URL, data=body, method="POST",
        headers={"Authorization": f"Bearer {api_key}",
                 "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as resp:
        return json.loads(resp.read().decode())


def _is_model_error(exc: Exception) -> bool:
    if isinstance(exc, urllib.error.HTTPError) and exc.code in (400, 404):
        try:
            detail = exc.read().decode(errors="ignore").lower()
        except Exception:
            detail = ""
        return "model" in detail
    return False


def _clean_opinion(text) -> str | None:
    if not isinstance(text, str):
        return None
    cleaned = re.sub(r"\s+", " ", text).strip()
    if len(cleaned) < 20:
        return None
    return cleaned[:MAX_OPINION_CHARS]


def _fetch_opinions(cv_text: str, jobs: list) -> dict:
    """One batched Groq call for the given jobs.

    Returns {job_index: opinion_text}; empty dict on any failure.
    """
    global _working_model
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or not jobs:
        return {}

    job_lines = []
    for i, job in enumerate(jobs):
        job_lines.append(
            f"Job {i}: {job.get('title')} at {job.get('company')}"
            f" ({job.get('location') or 'location not stated'}"
            f"{', remote' if job.get('remote') else ''}). "
            f"ML match score {job.get('score')} ({job.get('label')}). "
            f"Matched skills: {', '.join(job.get('matched_skills') or []) or 'none listed'}. "
            f"Missing skills: {', '.join(job.get('missing_skills') or []) or 'none listed'}. "
            f"Description: {(job.get('description') or '')[:600]}"
        )
    messages = [
        {"role": "system", "content": (
            "You are a career advisor giving a short second opinion on job "
            "matches. The match score comes from an ML model; do not "
            "question or restate it as your own. For each job, write 2-3 "
            "lines of professional English: why this job fits the "
            "candidate's CV, and the main gap to be aware of. Be specific "
            "to the CV and the job; never invent experience the CV does "
            "not show. Reply with JSON only: "
            '{"opinions": [{"job": 0, "opinion": "..."}]} with one entry '
            "per job, using the job numbers given."
        )},
        {"role": "user", "content": (
            f"Candidate CV:\n{cv_text[:4000]}\n\nJobs:\n"
            + "\n\n".join(job_lines)
        )},
    ]

    for model in _models_to_try():
        try:
            payload = _post_groq(api_key, model, messages)
        except Exception as exc:  # noqa: BLE001 - degrade, never fail search
            if _is_model_error(exc):
                logger.warning("groq model %s rejected, trying next", model)
                continue
            logger.warning("groq opinion call failed: %s", exc)
            return {}
        try:
            content = payload["choices"][0]["message"]["content"]
            parsed = json.loads(content)
            opinions = {}
            for entry in parsed.get("opinions", []):
                idx = entry.get("job")
                text = _clean_opinion(entry.get("opinion"))
                if isinstance(idx, int) and 0 <= idx < len(jobs) and text:
                    opinions[idx] = text
            if opinions:
                _working_model = model
                logger.info("groq opinions ok model=%s jobs=%d",
                            model, len(opinions))
            return opinions
        except Exception as exc:  # noqa: BLE001
            logger.warning("groq opinion parse failed: %s", exc)
            return {}
    logger.warning("groq: no candidate model accepted on this account")
    return {}


def attach_opinions(db, jobs: list, resume) -> None:
    """Attach `second_opinion` to the top scored jobs, in place.

    Cache-first: opinions already stored for this CV+job are reused,
    only misses go to Groq (one batched call). Any failure leaves
    jobs untouched.
    """
    if not resume or not jobs:
        return
    top = [job for job in jobs[:TOP_N] if job.get("score") is not None]
    if not top:
        return
    try:
        from app.models.opinion_cache import OpinionCache

        now = datetime.now(timezone.utc)
        misses, miss_keys = [], []
        for job in top:
            key = _opinion_key(resume.extracted_text, job)
            row = (db.query(OpinionCache)
                   .filter(OpinionCache.cache_key == key)
                   .first())
            expires = row.expires_at if row else None
            if expires is not None and expires.tzinfo is None:
                expires = expires.replace(tzinfo=timezone.utc)
            if row and expires and expires > now:
                # Empty opinion = Groq was tried and gave nothing for
                # this job; do not re-call on every repeat search.
                if row.opinion:
                    job["second_opinion"] = row.opinion
            else:
                misses.append(job)
                miss_keys.append((key, row))

        if misses and groq_configured():
            fetched = _fetch_opinions(resume.extracted_text, misses)
            expires = now + timedelta(days=CACHE_TTL_DAYS)
            for idx, job in enumerate(misses):
                text = fetched.get(idx)
                key, row = miss_keys[idx]
                if text:
                    job["second_opinion"] = text
                    row_expires = expires
                else:
                    # Negative-cache for a day so repeat searches do
                    # not burn Groq calls on the same job.
                    text = ""
                    row_expires = now + timedelta(days=1)
                if row:
                    row.opinion = text
                    row.created_at = now
                    row.expires_at = row_expires
                else:
                    db.add(OpinionCache(cache_key=key, opinion=text,
                                        created_at=now, expires_at=row_expires))
            db.commit()
    except Exception as exc:  # noqa: BLE001 - opinions are optional
        logger.warning("groq opinion attach failed: %s", exc)
        try:
            db.rollback()
        except Exception:
            pass
