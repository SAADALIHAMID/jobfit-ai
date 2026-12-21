import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models import analysis as analysis_model
from app.models import job_cache as job_cache_model  # noqa: F401  (creates cache table)
from app.models.resume import Resume
from app.models.user import User
from app.routers import analysis, auth, jobs, resumes

Base.metadata.create_all(bind=engine)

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


@app.get("/")
def root():
    return {"message": "JobFit AI running"}
