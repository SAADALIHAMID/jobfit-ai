from datetime import datetime

from pydantic import BaseModel


class AnalysisCreate(BaseModel):
    resume_id: int
    job_description: str


class AnalysisResponse(BaseModel):
    id: int
    resume_id: int
    score: int
    label: str
    matched_skills: list[str]
    missing_skills: list[str]
    extra_skills: list[str]
    created_at: datetime

    class Config:
        from_attributes = True
