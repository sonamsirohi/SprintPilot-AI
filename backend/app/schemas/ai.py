from pydantic import BaseModel
from typing import Any

class ProjectPlanRequest(BaseModel):
    project_id: int

class ProjectPlanResponse(BaseModel):
    model_config = {
        "extra": "allow"
    }

    overview: Any = None
    objectives: Any = None
    requirements: Any = None
    epics: Any = None
    tasks: Any = None
    sprints: Any = None
    priority_guidance: Any = None
    dependency_summary: Any = None
    project_timeline: Any = None
    effort_summary: Any = None
    definition_of_done: Any = None
    risks_and_mitigations: Any = None
    post_launch_backlog_candidates: Any = None

class CreatePlanRequest(BaseModel):
    project_id: int
    plan: dict[str, Any]

class CreatePlanResponse(BaseModel):
    message: str
    project_id: int
    sprint_count: int
    task_count: int