from pydantic import BaseModel
from typing import Optional


class ReportGenerateRequest(BaseModel):
    project_id: int
    report_type: str
    format: str


class ReportResponse(BaseModel):
    id: int
    project_id: int
    name: str
    report_type: str
    format: str
    source: str
    status: str
    created_by: str
    ai_summary: Optional[str] = None
    created_at: Optional[str] = None