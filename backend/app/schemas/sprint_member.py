from datetime import datetime

from pydantic import BaseModel, Field


class SprintMemberCreate(BaseModel):
    sprint_id: int
    user_id: int
    available_hours: float = Field(
        default=40,
        ge=0
    )


class SprintMemberResponse(BaseModel):
    id: int
    sprint_id: int
    user_id: int

    user_name: str | None = None
    user_email: str | None = None

    available_hours: float
    planned_hours: float

    created_at: datetime | None = None

    class Config:
        from_attributes = True