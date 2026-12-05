from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, Field

class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    project_id: int
    requirement_id: Optional[int] = None
    assignee_id: int
    status: str = "To Do"
    priority: str = "Medium"
    due_date: Optional[date] = None
    story_points: Optional[int] = None
    sprint: Optional[str] = "Backlog"
    enhance_with_ai: bool = True

class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]

    project_id: int
    project_name: Optional[str] = None

    requirement_id: Optional[int] = None

    assignee_id: int
    assignee_name: Optional[str] = None

    status: str
    priority: str
    due_date: Optional[date]
    story_points: Optional[int]
    sprint: Optional[str]
    enhance_with_ai: bool

    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True