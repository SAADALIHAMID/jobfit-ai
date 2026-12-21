from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String

from app.database import Base

# Every free account starts with this many job-search credits
# (Saad's decision, 21 Dec 2026). One fresh search costs 1 credit;
# a cache-hit repeat search is free.
SIGNUP_CREDITS = 20
SEARCH_COST = 1


class CreditTransaction(Base):
    """Audit log for every credit grant / spend."""

    __tablename__ = "credit_transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    amount = Column(Integer, nullable=False)  # +20 grant, -1 search, ...
    reason = Column(String, nullable=False)  # signup_bonus, job_search, backfill
    balance_after = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True),
                        default=lambda: datetime.now(timezone.utc))
