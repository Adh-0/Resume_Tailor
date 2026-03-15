from datetime import datetime
from typing import Optional

from sqlmodel import Field, SQLModel


class TailorJob(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    status: str = Field(default="pending")   # pending | running | done | error
    result_json: Optional[str] = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)
