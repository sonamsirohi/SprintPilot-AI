from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from openai import OpenAI

from app.database import get_db
from app.models.requirement import Requirement
from app.models.project import Project
from app.models.task import Task
from app.schemas.requirement import RequirementCreate

import os
import json

router = APIRouter(
    prefix="/api/requirements",
    tags=["Requirements"]
)

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY")
)


# ============================================================
# GET REQUIREMENTS
# ============================================================

@router.get("/")
def get_requirements(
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

    requirements = (
        db.query(Requirement)
        .filter(
            Requirement.project_id == project_id
        )
        .order_by(
            Requirement.id.asc()
        )
        .all()
    )

    result = []

    for requirement in requirements:

        task_count = db.query(Task).filter(
            Task.requirement_id == requirement.id
        ).count()

        result.append({
            "id": requirement.id,
            "requirement_code": requirement.requirement_code,
            "title": requirement.title,
            "description": requirement.description,
            "priority": requirement.priority,
            "status": requirement.status,
            "project_id": requirement.project_id,
            "tasks": task_count,
            "tasks_generated": requirement.tasks_generated
        })

    return result


# ============================================================
# CREATE REQUIREMENT
# ============================================================

@router.post("/")
def create_requirement(
    requirement_data: RequirementCreate,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == requirement_data.project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    count = db.query(Requirement).filter(
        Requirement.project_id == requirement_data.project_id
    ).count()

    requirement_code = f"REQ-{count + 1:03d}"

    requirement = Requirement(
        requirement_code=requirement_code,
        title=requirement_data.title,
        description=requirement_data.description,
        priority=requirement_data.priority,
        status=requirement_data.status,
        project_id=requirement_data.project_id,
        tasks_generated=False
    )

    db.add(requirement)
    db.commit()
    db.refresh(requirement)

    return {
        "id": requirement.id,
        "requirement_code": requirement.requirement_code,
        "title": requirement.title,
        "description": requirement.description,
        "priority": requirement.priority,
        "status": requirement.status,
        "project_id": requirement.project_id,
        "tasks": 0,
        "tasks_generated": False
    }


# ============================================================
# GENERATE TASKS FROM REQUIREMENT
# ============================================================

@router.post("/{requirement_id}/generate-tasks")
def generate_tasks(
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

    # Prevent duplicate generation
    if requirement.tasks_generated:

        existing_count = db.query(Task).filter(
            Task.requirement_id == requirement.id
        ).count()

        return {
            "message": "Tasks have already been generated for this requirement.",
            "requirement_id": requirement.id,
            "requirement_code": requirement.requirement_code,
            "tasks_created": existing_count,
            "already_generated": True
        }

    project = db.query(Project).filter(
        Project.id == requirement.project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    prompt = f"""
You are an AI project management assistant.

Project:
{project.name}

Requirement ID:
{requirement.requirement_code}

Requirement:
{requirement.title}

Description:
{requirement.description}

Priority:
{requirement.priority}

Generate 3 to 5 actionable software development tasks.

Return ONLY valid JSON in this format:

{{
  "tasks": [
    {{
      "title": "Task title",
      "description": "Task description",
      "priority": "High",
      "story_points": 3
    }}
  ]
}}

Rules:
- Tasks must directly relate to the requirement.
- Do not invent unrelated functionality.
- Priority must be High, Medium or Low.
- Story points should normally be 1, 2, 3, 5 or 8.
"""

    try:

        response = client.responses.create(
            model="gpt-5.6-luna",
            input=prompt
        )

        raw_output = response.output_text

        data = json.loads(raw_output)

        generated_tasks = data.get("tasks", [])

        if not generated_tasks:
            raise HTTPException(
                status_code=500,
                detail="AI did not generate any tasks."
            )

        created_tasks = []

        for item in generated_tasks:

            task = Task(
                title=item.get(
                    "title",
                    "Generated Task"
                ),

                description=item.get(
                    "description",
                    ""
                ),

                project_id=requirement.project_id,

                # IMPORTANT
                # Link task to requirement
                requirement_id=requirement.id,

                assignee_id=1,

                status="To Do",

                priority=item.get(
                    "priority",
                    requirement.priority
                ),

                story_points=item.get(
                    "story_points",
                    3
                ),

                sprint="Backlog",

                enhance_with_ai=True
            )

            db.add(task)
            created_tasks.append(task)

        # Mark requirement as generated
        requirement.tasks_generated = True

        # Move requirement to In Progress
        requirement.status = "In Progress"

        db.commit()

        # Refresh generated tasks so IDs are available
        for task in created_tasks:
            db.refresh(task)

        return {
            "message": "Tasks generated successfully",
            "requirement_id": requirement.id,
            "requirement_code": requirement.requirement_code,
            "tasks_created": len(created_tasks),
            "already_generated": False,
            "tasks": [
                {
                    "id": task.id,
                    "title": task.title,
                    "description": task.description,
                    "priority": task.priority,
                    "story_points": task.story_points,
                    "requirement_id": task.requirement_id
                }
                for task in created_tasks
            ]
        }

    except json.JSONDecodeError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="AI returned invalid task data."
        )

    except HTTPException:

        db.rollback()

        raise

    except Exception as e:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Unable to generate tasks: {str(e)}"
        )