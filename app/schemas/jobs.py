from pydantic import BaseModel, Field


class JobSearchRequest(BaseModel):
    # query may be omitted: the backend then derives it from the skills
    # in the user's latest uploaded CV.
    query: str | None = Field(default=None, max_length=200)
    location: str | None = Field(default=None, max_length=120)
    remote: bool = False
    limit: int = Field(default=30, ge=1, le=100)


class JobOut(BaseModel):
    title: str
    company: str
    location: str | None = None
    remote: bool = False
    description: str = ""
    apply_url: str
    posted_at: str | None = None
    # Small "via <source>" credit (source terms require it) + the
    # original apply link above.
    source: str | None = None
    # Saad's ML model score for this job against the user's CV.
    # None when the user has no CV uploaded yet.
    score: int | None = None
    label: str | None = None
    matched_skills: list[str] = []
    missing_skills: list[str] = []
    # Groq second opinion (Step 3a): short explanation on the top
    # scored jobs only. The score above stays the ML model's; this
    # never changes it. None when Groq is not configured or failed.
    second_opinion: str | None = None


class JobSearchResponse(BaseModel):
    query: str
    # What was actually searched. When keywords are left empty these
    # are the role titles read from the user's CV (e.g. ["AI Engineer",
    # "Python Developer"]) so the UI can show them transparently.
    searched_for: list[str] = []
    derived_from_cv: bool = False
    location: str | None = None
    remote: bool = False
    count: int
    cached: bool = False
    # User credits: a fresh search costs 1, a cache-hit repeat is free.
    credits_charged: int = 0
    credits_balance: int = 0
    message: str | None = None
    jobs: list[JobOut]
