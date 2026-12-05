from datetime import date, time, datetime
from typing import Optional
from pydantic import BaseModel, Field


class MeetingCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    project_id: int
    meeting_type: str
    meeting_date: date
    meeting_time: time
    duration: str = "30 minutes"
    meeting_link: Optional[str] = None
    participant_ids: list[int] = []
    agenda: Optional[str] = None
    ai_enabled: bool = True


class MeetingSummaryRequest(BaseModel):
    transcript: str = Field(..., min_length=1)


class MeetingResponse(BaseModel):
    id: int
    title: str
    project_id: int
    meeting_type: str
    meeting_date: date
    meeting_time: time
    duration: str
    meeting_link: Optional[str]
    agenda: Optional[str]
    ai_enabled: bool
    status: str
    summary: Optional[str]
    decisions: Optional[str]
    action_items: Optional[str]
    created_by: int
    created_at: Optional[datetime]

    participants: list[dict] = []

    model_config = {
        "from_attributes": True
    }