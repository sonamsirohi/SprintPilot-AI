from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.task import Task
from app.models.project import Project
from app.models.user import User
from app.models.requirement import Requirement
from app.schemas.task import TaskCreate, TaskResponse

router = APIRouter(
    prefix="/api/tasks",
    tags=["Tasks"]
)


# ============================================================
# CREATE TASK
# ============================================================

@router.post(
    "/",
    response_model=TaskResponse
)
def create_task(
    task_data: TaskCreate,
    db: Session = Depends(get_db)
):

    # Check project
    project = db.query(Project).filter(
        Project.id == task_data.project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    # Check assignee
    user = db.query(User).filter(
        User.id == task_data.assignee_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Assignee not found"
        )

    # Check requirement if provided
    if task_data.requirement_id is not None:

        requirement = db.query(Requirement).filter(
            Requirement.id == task_data.requirement_id
        ).first()

        if not requirement:
            raise HTTPException(
                status_code=404,
                detail="Requirement not found"
            )

    new_task = Task(
        title=task_data.title,
        description=task_data.description,
        project_id=task_data.project_id,
        requirement_id=task_data.requirement_id,
        assignee_id=task_data.assignee_id,
        status=task_data.status,
        priority=task_data.priority,
        due_date=task_data.due_date,
        story_points=task_data.story_points,
        sprint=task_data.sprint,
        enhance_with_ai=task_data.enhance_with_ai
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return new_task


# ============================================================
# GET ALL TASKS
# ============================================================

@router.get(
    "/",
    response_model=list[TaskResponse]
)
def get_tasks(
    db: Session = Depends(get_db)
):

    tasks = (
        db.query(
            Task,
            Project.name.label("project_name"),
            User.name.label("assignee_name")
        )
        .join(
            Project,
            Task.project_id == Project.id
        )
        .join(
            User,
            Task.assignee_id == User.id
        )
        .order_by(
            Task.created_at.desc()
        )
        .all()
    )

    result = []

    for task, project_name, assignee_name in tasks:

        result.append({
            "id": task.id,
            "title": task.title,
            "description": task.description,

            "project_id": task.project_id,
            "project_name": project_name,

            "requirement_id": task.requirement_id,

            "assignee_id": task.assignee_id,
            "assignee_name": assignee_name,

            "status": task.status,
            "priority": task.priority,
            "due_date": task.due_date,
            "story_points": task.story_points,
            "sprint": task.sprint,
            "enhance_with_ai": task.enhance_with_ai,

            "created_at": task.created_at,
            "updated_at": task.updated_at
        })

    return result


# ============================================================
# GET TASKS BY PROJECT
# ============================================================

@router.get(
    "/project/{project_id}",
    response_model=list[TaskResponse]
)
def get_project_tasks(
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

    tasks = (
        db.query(
            Task,
            Project.name.label("project_name"),
            User.name.label("assignee_name")
        )
        .join(
            Project,
            Task.project_id == Project.id
        )
        .join(
            User,
            Task.assignee_id == User.id
        )
        .filter(
            Task.project_id == project_id
        )
        .order_by(
            Task.created_at.desc()
        )
        .all()
    )

    result = []

    for task, project_name, assignee_name in tasks:

        result.append({
            "id": task.id,
            "title": task.title,
            "description": task.description,

            "project_id": task.project_id,
            "project_name": project_name,

            "requirement_id": task.requirement_id,

            "assignee_id": task.assignee_id,
            "assignee_name": assignee_name,

            "status": task.status,
            "priority": task.priority,
            "due_date": task.due_date,
            "story_points": task.story_points,
            "sprint": task.sprint,
            "enhance_with_ai": task.enhance_with_ai,

            "created_at": task.created_at,
            "updated_at": task.updated_at
        })

    return result


# ============================================================
# GET TASKS BY REQUIREMENT
# IMPORTANT: THIS MUST COME BEFORE /{task_id}
# ============================================================

@router.get(
    "/requirement/{requirement_id}"
)
def get_tasks_by_requirement(
    requirement_id: int,
    db: Session = Depends(get_db)
):

    requirement = db.query(Requirement).filter(
        Requirement.id == requirement_id
    ).first()

    if not requirement:
        raise HTTPException(
            status_code=404,
            detail="Requirement not found"
        )

    tasks = (
        db.query(Task)
        .filter(
            Task.requirement_id == requirement_id
        )
        .order_by(
            Task.created_at.desc()
        )
        .all()
    )

    return [
        {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "project_id": task.project_id,
            "requirement_id": task.requirement_id,
            "assignee_id": task.assignee_id,
            "status": task.status,
            "priority": task.priority,
            "story_points": task.story_points,
            "sprint": task.sprint,
            "due_date": (
                str(task.due_date)
                if task.due_date
                else None
            )
        }
        for task in tasks
    ]


# ============================================================
# GET TASK BY ID
# ============================================================

@router.get(
    "/{task_id}",
    response_model=TaskResponse
)
def get_task(
    task_id: int,
    db: Session = Depends(get_db)
):

    task_data = (
        db.query(
            Task,
            Project.name.label("project_name"),
            User.name.label("assignee_name")
        )
        .join(
            Project,
            Task.project_id == Project.id
        )
        .join(
            User,
            Task.assignee_id == User.id
        )
        .filter(
            Task.id == task_id
        )
        .first()
    )

    if not task_data:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    task, project_name, assignee_name = task_data

    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,

        "project_id": task.project_id,
        "project_name": project_name,

        "requirement_id": task.requirement_id,

        "assignee_id": task.assignee_id,
        "assignee_name": assignee_name,

        "status": task.status,
        "priority": task.priority,
        "due_date": task.due_date,
        "story_points": task.story_points,
        "sprint": task.sprint,
        "enhance_with_ai": task.enhance_with_ai,

        "created_at": task.created_at,
        "updated_at": task.updated_at
    }