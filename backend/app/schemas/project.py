from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, Field


class ProjectCreate(BaseModel):

    name: str = Field(
        ...,
        min_length=1,
        max_length=150
    )

    description: Optional[str] = None

    project_type: str

    methodology: str

    start_date: Optional[date] = None

    target_end_date: Optional[date] = None

    priority: str = "Medium"

    status: str = "Planning"

    generate_ai_plan: bool = True


class ProjectResponse(BaseModel):

    id: int

    name: str

    description: Optional[str]

    project_type: str

    methodology: str

    start_date: Optional[date]

    target_end_date: Optional[date]

    priority: str

    status: str

    generate_ai_plan: bool

    owner_id: int

    created_at: Optional[datetime]

    class Config:
        from_attributes = True