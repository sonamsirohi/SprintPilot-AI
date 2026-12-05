import os
import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from openai import OpenAI
from dotenv import load_dotenv

from app.database import get_db
from app.models.project import Project
from app.models.task import Task
from app.models.sprint import Sprint

from app.schemas.ai import (
    ProjectPlanRequest,
    ProjectPlanResponse,
    CreatePlanRequest,
    CreatePlanResponse
)

load_dotenv()

router = APIRouter(
    prefix="/api/ai",
    tags=["AI"]
)

api_key = os.getenv("OPENAI_API_KEY")

if not api_key:
    raise RuntimeError(
        "OPENAI_API_KEY is not configured in the .env file"
    )

client = OpenAI(
    api_key=api_key
)


@router.post(
    "/project-plan",
    response_model=ProjectPlanResponse
)
def generate_project_plan(
    request: ProjectPlanRequest,
    db: Session = Depends(get_db)
):

    project = (
        db.query(Project)
        .filter(Project.id == request.project_id)
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    project_information = {
        "id": project.id,
        "name": project.name,
        "description": project.description,
        "project_type": project.project_type,
        "methodology": project.methodology,
        "start_date": (
            str(project.start_date)
            if project.start_date
            else None
        ),
        "target_end_date": (
            str(project.target_end_date)
            if project.target_end_date
            else None
        ),
        "priority": project.priority,
        "status": project.status
    }

    prompt = f"""
You are an expert software project manager,
Agile delivery manager and software engineering planner.

Create a complete and realistic software project plan.

PROJECT INFORMATION:

{json.dumps(project_information, indent=2)}

Return ONLY ONE valid JSON object.

The JSON must contain exactly these top-level sections:

1. overview
2. objectives
3. requirements
4. epics
5. tasks
6. sprints
7. priority_guidance
8. dependency_summary
9. project_timeline
10. effort_summary
11. definition_of_done
12. risks_and_mitigations
13. post_launch_backlog_candidates

IMPORTANT JSON RULES:

- Return valid JSON only.
- Do not use Markdown.
- Do not use ```json.
- Do not add explanations outside the JSON.
- Use double quotes for all JSON keys and string values.
- Escape double quotes inside string values.
- Every object property must be separated by a comma.
- Never leave a trailing comma.
- Do not generate comments inside JSON.
- Do not generate unescaped newline characters inside string values.
- Make sure all arrays and objects are properly closed.
- Before returning the response, verify that the entire response is valid JSON.

Generate realistic software development information.

Use practical Agile planning.

Do not invent real employee names.

Use roles such as:

Product Manager
UX/UI Designer
Frontend Developer
Backend Developer
AI/ML Engineer
QA Engineer
DevOps Engineer
Data Engineer

TASKS SHOULD CONTAIN:

id
epic_id
name
description
priority
story_points
estimated_hours
suggested_assignee_role
sprint_id
dependencies
deliverable

Story points should generally be between 1 and 13.

Estimated hours should be realistic.

Dependencies should contain task IDs.

If a task has no dependency, return [].

SPRINTS SHOULD CONTAIN:

id
name
goal
duration
task_ids
story_points

For sprint duration, ALWAYS use an object with:

start_date
end_date
calendar_days
working_days

Example:

"duration": {{
    "start_date": "2026-09-08",
    "end_date": "2026-09-11",
    "calendar_days": 4,
    "working_days": 4
}}

Use valid ISO dates in YYYY-MM-DD format.

The generated plan should be detailed enough
for an actual software development team to use.

PROJECT DATA:

{json.dumps(project_information, indent=2)}
"""

    try:

        response = client.responses.create(
            model="gpt-5.6-luna",
            input=prompt
        )

    except Exception as e:

        print("================================")
        print("OPENAI ERROR")
        print("================================")
        print(str(e))
        print("================================")

        raise HTTPException(
            status_code=500,
            detail=f"AI service failed: {str(e)}"
        )

    ai_text = response.output_text

    print("================================")
    print("AI RESPONSE")
    print("================================")
    print(ai_text)
    print("================================")

    try:

        plan = json.loads(ai_text)

    except json.JSONDecodeError as e:

        print("================================")
        print("INVALID AI JSON")
        print("================================")
        print(f"JSON ERROR: {e}")
        print(f"LINE: {e.lineno}")
        print(f"COLUMN: {e.colno}")
        print(f"POSITION: {e.pos}")
        print("================================")

        raise HTTPException(
            status_code=500,
            detail=(
                f"AI returned invalid JSON. "
                f"Line {e.lineno}, column {e.colno}: {e.msg}"
            )
        )

    if not isinstance(plan, dict):

        raise HTTPException(
            status_code=500,
            detail="AI response must be a JSON object"
        )

    return ProjectPlanResponse(
        **plan
    )


@router.post(
    "/project-plan/create",
    response_model=CreatePlanResponse
)
def create_project_plan(
    request: CreatePlanRequest,
    db: Session = Depends(get_db)
):

    project = (
        db.query(Project)
        .filter(Project.id == request.project_id)
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    plan = request.plan

    sprints_data = plan.get(
        "sprints",
        []
    )

    tasks_data = plan.get(
        "tasks",
        []
    )

    if not isinstance(
        sprints_data,
        list
    ):
        sprints_data = []

    if not isinstance(
        tasks_data,
        list
    ):
        tasks_data = []

    created_sprints = {}

    sprint_count = 0
    task_count = 0

    try:

        # ==========================================
        # CREATE SPRINTS
        # ==========================================

        for sprint_data in sprints_data:

            if not isinstance(
                sprint_data,
                dict
            ):
                continue

            sprint_name = (
                sprint_data.get("name")
                or f"Sprint {sprint_count + 1}"
            )

            sprint_goal = (
                sprint_data.get("goal")
                or "Complete planned project tasks."
            )

            duration_value = sprint_data.get(
                "duration"
            )

            start_date_value = None
            end_date_value = None

            if isinstance(
                duration_value,
                dict
            ):

                start_date_value = (
                    duration_value.get(
                        "start_date"
                    )
                )

                end_date_value = (
                    duration_value.get(
                        "end_date"
                    )
                )

                working_days = (
                    duration_value.get(
                        "working_days"
                    )
                )

                if (
                    start_date_value
                    and end_date_value
                ):

                    duration = (
                        f"{start_date_value} "
                        f"to {end_date_value}"
                    )

                elif working_days:

                    duration = (
                        f"{working_days} "
                        f"Working Days"
                    )

                else:

                    duration = "2 Weeks"

            elif isinstance(
                duration_value,
                str
            ):

                duration = duration_value

            else:

                duration = "2 Weeks"

            # ------------------------------------------
            # START DATE
            # ------------------------------------------

            if start_date_value:

                try:

                    from datetime import date

                    start_date = date.fromisoformat(
                        start_date_value
                    )

                except (
                    ValueError,
                    TypeError
                ):

                    start_date = (
                        project.start_date
                    )

            else:

                start_date = (
                    project.start_date
                )

            # ------------------------------------------
            # END DATE
            # ------------------------------------------

            if end_date_value:

                try:

                    from datetime import date

                    end_date = date.fromisoformat(
                        end_date_value
                    )

                except (
                    ValueError,
                    TypeError
                ):

                    end_date = None

            else:

                end_date = None

            # ------------------------------------------
            # STORY POINTS
            # ------------------------------------------

            story_points_value = (
                sprint_data.get(
                    "story_points"
                )
                or 0
            )

            try:

                story_points = int(
                    story_points_value
                )

            except (
                ValueError,
                TypeError
            ):

                story_points = 0

            # ------------------------------------------
            # CREATE SPRINT
            # ------------------------------------------

            new_sprint = Sprint(
                project_id=project.id,
                name=sprint_name,
                duration=duration,
                start_date=start_date,
                end_date=end_date,
                goal=sprint_goal,
                planned_story_points=story_points,
                status="Planned",
                is_active=False,
                generate_ai_plan=False
            )

            db.add(new_sprint)

            db.flush()

            # ------------------------------------------
            # MAP AI SPRINT ID
            # ------------------------------------------

            sprint_id_from_ai = (
                sprint_data.get("id")
            )

            if sprint_id_from_ai:

                created_sprints[
                    str(sprint_id_from_ai)
                ] = new_sprint.id

            sprint_count += 1

        # ==========================================
        # CREATE TASKS
        # ==========================================

        for task_data in tasks_data:

            if not isinstance(
                task_data,
                dict
            ):
                continue

            title = (
                task_data.get("name")
                or task_data.get("title")
                or "Untitled Task"
            )

            description = (
                task_data.get(
                    "description"
                )
                or ""
            )

            priority = (
                task_data.get(
                    "priority"
                )
                or "Medium"
            )

            story_points_value = (
                task_data.get(
                    "story_points"
                )
                or 0
            )

            try:

                story_points = int(
                    story_points_value
                )

            except (
                ValueError,
                TypeError
            ):

                story_points = 0

            sprint_from_ai = (
                task_data.get(
                    "sprint_id"
                )
            )

            sprint_value = "Backlog"

            if sprint_from_ai:

                sprint_value = str(
                    sprint_from_ai
                )

                if (
                    str(sprint_from_ai)
                    in created_sprints
                ):

                    sprint_value = str(
                        created_sprints[
                            str(sprint_from_ai)
                        ]
                    )

            new_task = Task(
                title=title,
                description=description,
                project_id=project.id,
                assignee_id=project.owner_id,
                status="To Do",
                priority=priority,
                due_date=None,
                story_points=story_points,
                sprint=sprint_value,
                enhance_with_ai=False
            )

            db.add(new_task)

            task_count += 1

        # ==========================================
        # SAVE
        # ==========================================

        db.commit()

    except Exception as e:

        db.rollback()

        print("================================")
        print("CREATE PLAN ERROR")
        print("================================")
        print(str(e))
        print("================================")

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to create project plan: "
                f"{str(e)}"
            )
        )

    return {
        "message": "Project plan created successfully",
        "project_id": project.id,
        "sprint_count": sprint_count,
        "task_count": task_count
    }