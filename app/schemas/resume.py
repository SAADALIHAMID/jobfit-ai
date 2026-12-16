from datetime import datetime

from pydantic import BaseModel


class ResumeResponse(BaseModel):
    id: int
    filename: str
    text_length: int
    created_at: datetime

    class Config:
        from_attributes = True
