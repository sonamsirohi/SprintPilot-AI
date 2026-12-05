from pydantic import BaseModel
from typing import Optional

class RequirementCreate(BaseModel):
    project_id: int
    title: str
    description: Optional[str] = None
    priority: str = "Medium"
    status: str = "Draft"

class RequirementResponse(BaseModel):
    id: int
    requirement_code: str
    title: str
    description: Optional[str] = None
    priority: str
    status: str
    project_id: int
    tasks: int = 0
    tasks_generated: bool = False

    model_config = {
        "from_attributes": True
    }