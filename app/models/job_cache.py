from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, Column, DateTime, Integer, String

from app.database import Base


class JobSearchCache(Base):
    """Cached job-search results so repeat searches do not burn API quota
    (JSearch free tier is ~200 requests/month)."""

    __tablename__ = "job_search_cache"

    id = Column(Integer, primary_key=True, index=True)
    cache_key = Column(String, unique=True, index=True, nullable=False)
    query = Column(String, nullable=False)
    location = Column(String, nullable=True)
    remote = Column(Boolean, nullable=False, default=False)
    results = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True),
                        default=lambda: datetime.now(timezone.utc))
    expires_at = Column(DateTime(timezone=True), nullable=False)
