from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    # Job-search credits. New free accounts start with 20 (see
    # app/models/credit.py); existing rows are backfilled at startup
    # by the lightweight migration in app/main.py.
    credits = Column(Integer, nullable=False, default=20, server_default="20")
    created_at = Column(DateTime(timezone=True), server_default=func.now())