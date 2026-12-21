from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Integer, String, Text

from app.database import Base


class OpinionCache(Base):
    """Cached Groq second opinions, keyed by CV + job identity, so a
    repeat search never re-calls Groq for the same match."""

    __tablename__ = "opinion_cache"

    id = Column(Integer, primary_key=True, index=True)
    cache_key = Column(String, unique=True, index=True, nullable=False)
    opinion = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True),
                        default=lambda: datetime.now(timezone.utc))
    expires_at = Column(DateTime(timezone=True), nullable=False)
