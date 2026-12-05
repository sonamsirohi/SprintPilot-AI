from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db

from app.models.sprint import Sprint
from app.models.sprint_member import SprintMember
from app.models.project import Project
from app.models.user import User

from app.schemas.sprint import (
    SprintCreate,
    SprintResponse
)


router = APIRouter(
    prefix="/api/sprints",
    tags=["Sprints"]
)


@router.post(
    "/",
    response_model=SprintResponse
)
def create_sprint(
    sprint_data: SprintCreate,
    db: Session = Depends(get_db)
):

    # --------------------------------
    # 1. Check project
    # --------------------------------

    project = db.query(Project).filter(
        Project.id == sprint_data.project_id
    ).first()

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )


    # --------------------------------
    # 2. Check all sprint members
    # --------------------------------

    for member in sprint_data.members:

        user = db.query(User).filter(
            User.id == member.user_id
        ).first()

        if not user:

            raise HTTPException(
                status_code=404,
                detail=f"User with ID {member.user_id} not found"
            )


    # --------------------------------
    # 3. Create sprint
    # --------------------------------

    new_sprint = Sprint(

        project_id=sprint_data.project_id,

        name=sprint_data.name,

        duration=sprint_data.duration,

        start_date=sprint_data.start_date,

        end_date=sprint_data.end_date,

        goal=sprint_data.goal,

        planned_story_points=
            sprint_data.planned_story_points,

        status=sprint_data.status,

        is_active=sprint_data.is_active,

        generate_ai_plan=
            sprint_data.generate_ai_plan
    )


    db.add(new_sprint)

    db.flush()


    # --------------------------------
    # 4. Add sprint members
    # --------------------------------

    for member in sprint_data.members:

        sprint_member = SprintMember(

            sprint_id=new_sprint.id,

            user_id=member.user_id,

            available_hours=
                member.available_hours,

            planned_hours=0
        )

        db.add(sprint_member)


    # --------------------------------
    # 5. Save everything
    # --------------------------------

    db.commit()

    db.refresh(new_sprint)

    return new_sprint

@router.get(
    "/",
    response_model=list[SprintResponse]
)
def get_sprints(
    db: Session = Depends(get_db)
):

    sprints = (
        db.query(Sprint)
        .order_by(Sprint.created_at.desc())
        .all()
    )

    return sprints

@router.get(
    "/project/{project_id}",
    response_model=list[SprintResponse]
)
def get_project_sprints(
    project_id: int,
    db: Session = Depends(get_db)
):

    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    sprints = (
        db.query(Sprint)
        .filter(
            Sprint.project_id == project_id
        )
        .order_by(Sprint.created_at.asc())
        .all()
    )

    return sprints

@router.get(
    "/project/{project_id}",
    response_model=list[SprintResponse]
)
def get_project_sprints(
    project_id: int,
    db: Session = Depends(get_db)
):

    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    sprints = (
        db.query(Sprint)
        .filter(
            Sprint.project_id == project_id
        )
        .order_by(Sprint.created_at.asc())
        .all()
    )

    return sprints