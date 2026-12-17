from fastapi import FastAPI

from app.database import Base, engine
from app.models import analysis as analysis_model
from app.models.resume import Resume
from app.models.user import User
from app.routers import analysis, auth, resumes

Base.metadata.create_all(bind=engine)

app = FastAPI(title="JobFit AI")
app.include_router(auth.router)
app.include_router(resumes.router)
app.include_router(analysis.router)


@app.get("/")
def root():
    return {"message": "JobFit AI running"}
