from pydantic import BaseModel, Field


class JobSearchRequest(BaseModel):
    # query may be omitted: the backend then derives it from the skills
    # in the user's latest uploaded CV.
    query: str | None = Field(default=None, max_length=200)
    location: str | None = Field(default=None, max_length=120)
    remote: bool = False
    limit: int = Field(default=30, ge=1, le=100)


class JobOut(BaseModel):
    # Deliberately no source field: the user is never told where a job
    # listing came from.
    title: str
    company: str
    location: str | None = None
    remote: bool = False
    description: str = ""
    apply_url: str
    posted_at: str | None = None


class JobSearchResponse(BaseModel):
    query: str
    location: str | None = None
    remote: bool = False
    count: int
    cached: bool = False
    jobs: list[JobOut]
