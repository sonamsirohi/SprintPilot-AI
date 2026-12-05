from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectResponse


router = APIRouter(
    prefix="/api/projects",
    tags=["Projects"]
)


@router.post("/", response_model=ProjectResponse)
def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db)
):

    new_project = Project(
        name=project_data.name,
        description=project_data.description,
        project_type=project_data.project_type,
        methodology=project_data.methodology,
        start_date=project_data.start_date,
        target_end_date=project_data.target_end_date,
        priority=project_data.priority,
        status=project_data.status,
        generate_ai_plan=project_data.generate_ai_plan,

        # Temporary
        owner_id=1
    )

    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    return new_project

@router.get("/", response_model=list[ProjectResponse])
def get_projects(
    db: Session = Depends(get_db)
):
    projects = db.query(Project).order_by(
        Project.created_at.desc()
    ).all()

    return projects