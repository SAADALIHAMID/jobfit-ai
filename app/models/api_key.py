"""Public API keys + usage log (Saad's decision, 22 Dec 2026).

Every user can create their own API key, like the keys Saad got from
JSearch/Groq. Keys are shown once at creation and stored only as a
SHA-256 hash; a short prefix stays visible so users can tell keys
apart. Plans cap requests per day; weekly/monthly keys also expire.
Payment is not integrated yet - plan is stored per key and can be set
in the DB; new keys start on the free plan.
"""

from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String

from app.database import Base

# plan -> (requests per day, validity in days or None = no expiry)
PLANS = {
    "free": {"daily_limit": 50, "valid_days": None},
    "weekly": {"daily_limit": 500, "valid_days": 7},
    "monthly": {"daily_limit": 2000, "valid_days": 30},
}
PER_MINUTE_LIMIT = 60
KEY_PREFIX = "jf_live_"


def _now():
    return datetime.now(timezone.utc)


class ApiKey(Base):
    __tablename__ = "api_keys"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String, nullable=False, default="My API key")
    # Visible identification, e.g. "jf_live_a1b2c3d4" - never the full key.
    key_prefix = Column(String, nullable=False, index=True)
    # SHA-256 hex of the full key. Plaintext is never stored or logged.
    key_hash = Column(String, nullable=False, unique=True, index=True)
    plan = Column(String, nullable=False, default="free")
    expires_at = Column(DateTime(timezone=True), nullable=True)
    revoked_at = Column(DateTime(timezone=True), nullable=True)
    last_used_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=_now)

    @property
    def daily_limit(self) -> int:
        return PLANS.get(self.plan, PLANS["free"])["daily_limit"]


class ApiUsageLog(Base):
    """One row per public-API request, for limits + usage reporting."""

    __tablename__ = "api_usage_log"

    id = Column(Integer, primary_key=True, index=True)
    api_key_id = Column(Integer, ForeignKey("api_keys.id"),
                        nullable=False, index=True)
    endpoint = Column(String, nullable=False)
    status_code = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True), default=_now, index=True)
