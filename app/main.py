import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import inspect, text

from app.database import Base, engine
from app.models import analysis as analysis_model
from app.models import api_key as api_key_model  # noqa: F401  (creates API key tables)
from app.models import credit as credit_model  # noqa: F401  (creates credits table)
from app.models import job_cache as job_cache_model  # noqa: F401  (creates cache table)
from app.models import opinion_cache as opinion_cache_model  # noqa: F401  (Groq opinion cache)
from app.models.resume import Resume
from app.models.user import User
from app.routers import analysis, auth, jobs, public_api, resumes

Base.metadata.create_all(bind=engine)


def _migrate_credits_column():
    """Lightweight migration: create_all never adds columns to an
    existing table, so add users.credits by hand and backfill every
    existing account with the 20 free signup credits. Idempotent;
    works on PostgreSQL (Render) and SQLite (local tests)."""
    columns = {c["name"] for c in inspect(engine).get_columns("users")}
    with engine.begin() as conn:
        if "credits" not in columns:
            conn.execute(text(
                "ALTER TABLE users ADD COLUMN credits INTEGER NOT NULL DEFAULT 20"
            ))
        conn.execute(text("UPDATE users SET credits = 20 WHERE credits IS NULL"))


_migrate_credits_column()

app = FastAPI(title="JobFit AI")

# CORS - frontend (localhost:5173) ko backend access dene ke liye
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(resumes.router)
app.include_router(analysis.router)
app.include_router(jobs.router)
app.include_router(public_api.keys_router)
app.include_router(public_api.public_router)


@app.middleware("http")
async def public_api_cors(request, call_next):
    # The public API is meant to be called from anywhere, including
    # other people's browser apps, so /api/v1 allows any origin.
    # Auth is the X-API-Key header, never cookies.
    if request.url.path.startswith("/api/v1"):
        if request.method == "OPTIONS":
            from fastapi.responses import Response
            response = Response(status_code=204)
        else:
            response = await call_next(request)
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, X-API-Key"
        return response
    return await call_next(request)


@app.get("/")
def root():
    return {"message": "JobFit AI running"}
