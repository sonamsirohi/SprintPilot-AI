from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, Field


class SprintMemberInput(BaseModel):

    user_id: int

    available_hours: float = Field(
        default=40,
        ge=0
    )


class SprintCreate(BaseModel):

    project_id: int

    name: str = Field(
        ...,
        min_length=1,
        max_length=100
    )

    duration: str = "2 Weeks"

    start_date: date

    end_date: Optional[date] = None

    goal: str = Field(
        ...,
        min_length=1
    )

    planned_story_points: Optional[int] = None

    status: str = "Planned"

    is_active: bool = False

    generate_ai_plan: bool = True

    members: list[SprintMemberInput] = []


class SprintResponse(BaseModel):

    id: int

    project_id: int

    name: str

    duration: str

    start_date: date

    end_date: Optional[date]

    goal: str

    planned_story_points: Optional[int]

    status: str

    is_active: bool

    generate_ai_plan: bool

    created_at: Optional[datetime]

    class Config:
        from_attributes = True