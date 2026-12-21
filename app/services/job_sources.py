"""Job-finder: fetch jobs from every source in parallel.

Source credit (Step 2, terms checked 21 Dec 2026): RemoteOK, Remotive,
Jobicy and Himalayas require a small visible credit and the original
apply link, so every job carries its source label and the UI shows a
small "via <source>" line. The ML score stays the hero of the card.

Sources (all verified against their public docs, 21 Dec 2026):
- JSearch (RapidAPI, Google for Jobs data incl. Pakistan) - env-gated,
  JSEARCH_API_KEY; skipped gracefully when the key is absent.
- Remotive, RemoteOK, Arbeitnow, Himalayas, Jobicy - keyless public APIs.
- Adzuna - env-gated (ADZUNA_APP_ID / ADZUNA_APP_KEY), non-Pakistan only
  (Adzuna does not cover Pakistan).
- Jooble - env-gated (JOOBLE_API_KEY).

One adapter per source, one normalized Job shape, per-source timeout,
graceful degradation: a failing source never fails the whole search.
Stdlib only (urllib) so no new dependency is needed.
"""

import asyncio
import html
import json
import logging
import os
import re
import urllib.parse
import urllib.request
from datetime import datetime, timezone

logger = logging.getLogger("jobfit.jobs")

USER_AGENT = "JobFitAI/1.0 (+https://jobfit-ai-frontend-cn47.onrender.com)"
SOURCE_TIMEOUT_SECONDS = 12
MAX_PER_SOURCE = 50

# Adzuna country codes we can map a free-text location to. Pakistan is
# deliberately absent: Adzuna does not cover it.
ADZUNA_COUNTRIES = {
    "united states": "us", "usa": "us", "uk": "gb", "united kingdom": "gb",
    "india": "in", "germany": "de", "france": "fr", "canada": "ca",
    "australia": "au", "netherlands": "nl", "singapore": "sg",
    "uae": "ae", "united arab emirates": "ae",
}
PAKISTAN_HINTS = ("pakistan", "lahore", "karachi", "islamabad", "rawalpindi",
                  "faisalabad", "multan", "peshawar", "quetta")


def _clean(text, limit=4000):
    if not text:
        return ""
    text = html.unescape(str(text))
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:limit]


def _iso(value):
    """Best-effort ISO timestamp from epoch seconds or an ISO string."""
    if value in (None, ""):
        return None
    if isinstance(value, (int, float)):
        try:
            return datetime.fromtimestamp(value, tz=timezone.utc).isoformat()
        except (OverflowError, OSError, ValueError):
            return None
    text = str(value).strip()
    return text or None


def _job(title, company, location, remote, description, apply_url, posted_at):
    title = _clean(title, 300)
    company = _clean(company, 200)
    if not title or not apply_url:
        return None
    return {
        "title": title,
        "company": company,
        "location": _clean(location, 200) or None,
        "remote": bool(remote),
        "description": _clean(description),
        "apply_url": str(apply_url).strip(),
        "posted_at": _iso(posted_at),
    }


def _get_json(url, headers=None, data=None):
    req = urllib.request.Request(
        url,
        data=data,
        headers={"User-Agent": USER_AGENT, "Accept": "application/json",
                 **(headers or {})},
        method="POST" if data is not None else "GET",
    )
    with urllib.request.urlopen(req, timeout=SOURCE_TIMEOUT_SECONDS) as resp:
        return json.loads(resp.read().decode("utf-8", "replace"))


# ---------------------------------------------------------------- adapters
# Each adapter takes (query, location, remote) and returns normalized jobs.
# Keyword/location narrowing for the broad keyless feeds happens centrally
# in _filter(), because several of them ignore query parameters.

def _fetch_jsearch(query, location, remote):
    key = os.getenv("JSEARCH_API_KEY")
    if not key:
        return None  # not configured
    q = query
    if location:
        q = f"{query} in {location}"
    elif remote:
        q = f"{query} remote"
    # JSearch v5 (current on RapidAPI) moved search to /search-v2 with
    # a data.jobs envelope; the old /search route returns 404 (seen
    # live 21 Dec 2026). Try v2 first, fall back to the legacy route.
    params = {"query": q, "date_posted": "all"}
    if remote:
        params["work_from_home"] = "true"
    if location and any(h in location.lower() for h in PAKISTAN_HINTS):
        params["country"] = "pk"
    headers = {"X-RapidAPI-Key": key,
               "X-RapidAPI-Host": "jsearch.p.rapidapi.com"}
    try:
        payload = _get_json(
            "https://jsearch.p.rapidapi.com/search-v2?"
            + urllib.parse.urlencode(params), headers=headers)
    except Exception:
        legacy = {"query": q, "page": "1", "num_pages": "2"}
        if remote:
            legacy["remote_jobs_only"] = "true"
        payload = _get_json(
            "https://jsearch.p.rapidapi.com/search?"
            + urllib.parse.urlencode(legacy), headers=headers)
    data = payload.get("data") or []
    if isinstance(data, dict):
        data = data.get("jobs") or []
    jobs = []
    for item in data[:MAX_PER_SOURCE]:
        place = ", ".join(p for p in [item.get("job_city"),
                                      item.get("job_state"),
                                      item.get("job_country")] if p)
        job = _job(item.get("job_title"), item.get("employer_name"), place,
                   item.get("job_is_remote"), item.get("job_description"),
                   item.get("job_apply_link"),
                   item.get("job_posted_at_datetime_utc"))
        if job:
            jobs.append(job)
    return jobs


def _fetch_remotive(query, location, remote):
    params = {"search": query, "limit": str(MAX_PER_SOURCE)}
    url = "https://remotive.com/api/remote-jobs?" + urllib.parse.urlencode(params)
    payload = _get_json(url)
    jobs = []
    for item in (payload.get("jobs") or [])[:MAX_PER_SOURCE]:
        job = _job(item.get("title"), item.get("company_name"),
                   item.get("candidate_required_location"), True,
                   item.get("description"), item.get("url"),
                   item.get("publication_date"))
        if job:
            jobs.append(job)
    return jobs


def _fetch_remoteok(query, location, remote):
    payload = _get_json("https://remoteok.com/api")
    jobs = []
    # First array element is a legal/metadata notice, not a job.
    for item in (payload[1:] if isinstance(payload, list) else [])[:200]:
        if not isinstance(item, dict) or not item.get("position"):
            continue
        job = _job(item.get("position"), item.get("company"),
                   item.get("location") or "Worldwide", True,
                   item.get("description"), item.get("url") or item.get("apply_url"),
                   item.get("date") or item.get("epoch"))
        if job:
            jobs.append(job)
    return jobs


def _fetch_arbeitnow(query, location, remote):
    payload = _get_json("https://www.arbeitnow.com/api/job-board-api")
    jobs = []
    for item in (payload.get("data") or [])[:200]:
        job = _job(item.get("title"), item.get("company_name"),
                   item.get("location"), item.get("remote"),
                   item.get("description"), item.get("url"),
                   item.get("created_at"))
        if job:
            jobs.append(job)
    return jobs


def _fetch_himalayas(query, location, remote):
    params = {"q": query, "page": "1"}
    url = "https://himalayas.app/jobs/api/search?" + urllib.parse.urlencode(params)
    try:
        payload = _get_json(url)
    except Exception:
        payload = _get_json("https://himalayas.app/jobs/api?limit=50")
    jobs = []
    for item in (payload.get("jobs") or [])[:MAX_PER_SOURCE]:
        restrictions = item.get("locationRestrictions") or []
        place = ", ".join(str(r.get("name") if isinstance(r, dict) else r)
                          for r in restrictions) or "Worldwide"
        job = _job(item.get("title"), item.get("companyName"), place, True,
                   item.get("description") or item.get("excerpt"),
                   item.get("applicationLink") or item.get("guid"),
                   item.get("pubDate"))
        if job:
            jobs.append(job)
    return jobs


def _fetch_jobicy(query, location, remote):
    # tag must be 3-50 chars; send the first meaningful keyword.
    tag = next((w for w in re.split(r"\W+", query) if len(w) >= 3), "developer")
    params = {"count": "50", "tag": tag[:50]}
    url = "https://jobicy.com/api/jobs?" + urllib.parse.urlencode(params)
    payload = _get_json(url)
    jobs = []
    for item in (payload.get("jobs") or [])[:MAX_PER_SOURCE]:
        job = _job(item.get("jobTitle"), item.get("companyName"),
                   item.get("jobGeo"), True,
                   item.get("jobDescription") or item.get("jobExcerpt"),
                   item.get("url"), item.get("pubDate"))
        if job:
            jobs.append(job)
    return jobs


def _fetch_adzuna(query, location, remote):
    app_id, app_key = os.getenv("ADZUNA_APP_ID"), os.getenv("ADZUNA_APP_KEY")
    if not app_id or not app_key:
        return None  # not configured
    place = (location or "").lower()
    if any(hint in place for hint in PAKISTAN_HINTS):
        return []  # Adzuna does not cover Pakistan
    country = next((code for name, code in ADZUNA_COUNTRIES.items()
                    if name in place), "us" if remote or not place else None)
    if not country:
        return []
    params = {"app_id": app_id, "app_key": app_key,
              "results_per_page": "30", "what": query,
              "content-type": "application/json"}
    if location:
        params["where"] = location
    url = (f"https://api.adzuna.com/v1/api/jobs/{country}/search/1?"
           + urllib.parse.urlencode(params))
    payload = _get_json(url)
    jobs = []
    for item in (payload.get("results") or [])[:MAX_PER_SOURCE]:
        job = _job(item.get("title"),
                   (item.get("company") or {}).get("display_name"),
                   (item.get("location") or {}).get("display_name"),
                   remote, item.get("description"),
                   item.get("redirect_url"), item.get("created"))
        if job:
            jobs.append(job)
    return jobs


def _fetch_jooble(query, location, remote):
    key = os.getenv("JOOBLE_API_KEY")
    if not key:
        return None  # not configured
    body = json.dumps({"keywords": query,
                       "location": location or ("Remote" if remote else "")}).encode()
    # Jooble keys are per-country-domain: a pk.jooble.org key gets 403
    # from jooble.org (live-tested 21 Dec 2026). Default to the Pakistan
    # host; JOOBLE_HOST overrides if the key's country ever changes.
    host = os.getenv("JOOBLE_HOST", "pk.jooble.org")
    payload = _get_json(f"https://{host}/api/{key}",
                        headers={"Content-Type": "application/json"}, data=body)
    jobs = []
    for item in (payload.get("jobs") or [])[:MAX_PER_SOURCE]:
        job = _job(item.get("title"), item.get("company"),
                   item.get("location"), remote, item.get("snippet"),
                   item.get("link"), item.get("updated"))
        if job:
            jobs.append(job)
    return jobs


# name -> (adapter, env vars that must exist for it to run)
SOURCES = {
    "jsearch": (_fetch_jsearch, ["JSEARCH_API_KEY"]),
    "remotive": (_fetch_remotive, []),
    "remoteok": (_fetch_remoteok, []),
    "arbeitnow": (_fetch_arbeitnow, []),
    "himalayas": (_fetch_himalayas, []),
    "jobicy": (_fetch_jobicy, []),
    "adzuna": (_fetch_adzuna, ["ADZUNA_APP_ID", "ADZUNA_APP_KEY"]),
    "jooble": (_fetch_jooble, ["JOOBLE_API_KEY"]),
}

# Display names for the small "via <source>" credit line on job cards.
SOURCE_LABELS = {
    "jsearch": "JSearch",
    "remotive": "Remotive",
    "remoteok": "Remote OK",
    "arbeitnow": "Arbeitnow",
    "himalayas": "Himalayas",
    "jobicy": "Jobicy",
    "adzuna": "Adzuna",
    "jooble": "Jooble",
}

# Last-run status per source, internal only (health endpoint + logs).
_last_status = {name: {"configured": None, "ok": None, "count": None,
                       "error": None, "checked_at": None}
                for name in SOURCES}


def _tokens(text):
    return [t for t in re.split(r"[^a-z0-9+#.]+", (text or "").lower())
            if len(t) >= 2]


def _relevance(job, wanted):
    """Word-boundary relevance score. Substring matching is not enough:
    "ai" inside "available"/"manager" made finance and store-manager
    jobs match an "AI Engineer" search in live testing (21 Dec 2026).
    Title hits weigh most; a job needs a title hit, or at least two
    distinct query tokens in the description, to survive."""
    if not wanted:
        return 1
    title_tokens = set(_tokens(job["title"]))
    company_tokens = set(_tokens(job["company"]))
    desc_tokens = set(_tokens(job["description"]))
    if "ai" in wanted:
        # An "AI ..." search must actually be about AI/ML/LLM work, not
        # any engineering job whose description happens to mention it
        # once in passing is still allowed, but no AI-group token at
        # all means it is not an AI job.
        ai_group = {"ai", "ml", "llm", "genai", "nlp", "rag"}
        if not (ai_group & (title_tokens | desc_tokens)):
            return 0
        wanted = (wanted - {"ai"}) | ai_group
    title_hits = wanted & title_tokens
    desc_hits = wanted & desc_tokens
    if not title_hits and len(desc_hits) < min(2, len(wanted)):
        return 0
    score = (3 * len(title_hits) + len(wanted & company_tokens)
             + len(desc_hits))
    if {"ai", "ml", "llm", "genai", "nlp", "rag"} & title_tokens:
        score += 5  # AI in the title is the strongest signal we have
    return score


def _filter(jobs, query, location, remote):
    """Narrow broad feeds to the search, best match first. A job survives
    on relevance (see _relevance); a remote search keeps only remote
    jobs; a named place keeps matching-place or worldwide-remote jobs."""
    wanted = set(_tokens(query))
    place = (location or "").strip().lower()
    scored = []
    for job in jobs:
        score = _relevance(job, wanted)
        if score == 0:
            continue
        job_place = (job["location"] or "").lower()
        worldwide = any(w in job_place for w in
                        ("worldwide", "anywhere", "remote", "global"))
        if remote and not (job["remote"] or worldwide):
            continue
        if place and not remote:
            # "Lahore, Pakistan" must match "Lahore, Punjab, PK": match
            # any comma part, and treat Pakistan/PK/city names as one.
            parts = [part.strip() for part in place.split(",") if part.strip()]
            place_match = any(part in job_place for part in parts)
            if not place_match and any(h in place for h in PAKISTAN_HINTS):
                place_match = any(h in job_place for h in PAKISTAN_HINTS) \
                    or job_place.endswith(" pk") or ", pk" in job_place
            if not place_match and not (job["remote"] and worldwide):
                if not job["remote"]:
                    continue
                if job_place and not worldwide:
                    continue
        scored.append((score, job))
    scored.sort(key=lambda pair: (pair[0], pair[1]["posted_at"] or ""),
                reverse=True)
    return [job for _, job in scored]


def _dedupe(jobs):
    seen, unique = set(), []
    for job in jobs:
        # Remote jobs repeat per country (same Grafana role x5 in live
        # testing); for remote, title+company is the identity.
        place = "" if job["remote"] else (job["location"] or "")
        # Some boards bake the country into title/company
        # ("Staff AI Engineer | United Kingdom | Remote",
        # "Grafana Labs | UK"); strip "| ..." tails for identity.
        title = job["title"].split("|")[0]
        company = job["company"].split("|")[0]
        key = (re.sub(r"\W+", " ", title.lower()).strip(),
               re.sub(r"\W+", " ", company.lower()).strip(),
               re.sub(r"\W+", " ", place.lower()).strip())
        if key in seen:
            continue
        seen.add(key)
        unique.append(job)
    return unique


async def search_all_sources(query, location, remote):
    """Fetch every configured source in parallel.

    Returns (jobs, per_source_counts). Each job carries a "source"
    label for the small via-credit line; per_source_counts stays
    internal (logging/health/tests).
    """
    async def run(name, adapter, env_vars):
        configured = all(os.getenv(v) for v in env_vars)
        _last_status[name]["configured"] = configured
        _last_status[name]["checked_at"] = datetime.now(timezone.utc).isoformat()
        if not configured:
            _last_status[name].update(ok=None, count=None, error="not configured")
            return name, []
        try:
            jobs = await asyncio.wait_for(
                asyncio.to_thread(adapter, query, location, remote),
                timeout=SOURCE_TIMEOUT_SECONDS + 3,
            )
            jobs = _filter(jobs or [], query, location, remote)
            for job in jobs:
                job["source"] = SOURCE_LABELS.get(name, name)
            _last_status[name].update(ok=True, count=len(jobs), error=None)
            logger.info("job source %s ok: %d jobs", name, len(jobs))
            return name, jobs
        except Exception as exc:  # graceful degradation, never fail search
            _last_status[name].update(ok=False, count=0,
                                      error=f"{type(exc).__name__}: {exc}"[:200])
            logger.warning("job source %s failed: %s", name, exc)
            return name, []

    results = await asyncio.gather(
        *(run(name, adapter, env) for name, (adapter, env) in SOURCES.items())
    )
    counts = {name: len(jobs) for name, jobs in results}
    merged = _dedupe([job for _, jobs in results for job in jobs])
    wanted = set(_tokens(query))
    merged.sort(key=lambda j: (_relevance(j, wanted), j["posted_at"] or ""),
                reverse=True)
    return merged, counts


def dedupe_jobs(jobs):
    """Public dedupe for merging results across several queries."""
    return _dedupe(jobs)


def source_health():
    """Internal status for the auth-protected health endpoint."""
    return {
        name: {**status,
               "configured": all(os.getenv(v) for v in env_vars)}
        for name, (_, env_vars) in SOURCES.items()
        for status in [_last_status[name]]
    }
