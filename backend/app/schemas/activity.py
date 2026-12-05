from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ActivityResponse(BaseModel):
    id: int
    activity_type: str
    message: str
    project_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True