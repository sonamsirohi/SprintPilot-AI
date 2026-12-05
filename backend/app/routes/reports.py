import os

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form
)

from fastapi.responses import FileResponse

from sqlalchemy.orm import Session

from openai import OpenAI

from dotenv import load_dotenv

from app.database import get_db

from app.models.project import Project
from app.models.task import Task
from app.models.sprint import Sprint
from app.models.report import Report

from app.schemas.report import (
    ReportGenerateRequest,
    ReportResponse
)

from app.utils.report_generator import (
    generate_pdf,
    generate_excel,
    generate_ppt,
    REPORT_FOLDER
)


load_dotenv()

router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"]
)


api_key = os.getenv("OPENAI_API_KEY")

client = OpenAI(
    api_key=api_key
) if api_key else None


REPORT_NAMES = {
    "Project": "Project Status Report",
    "Sprint": "Sprint Performance Report",
    "Team": "Team Productivity Report",
    "Tasks": "Task Analytics Report",
    "Executive": "Executive Summary"
}


ALLOWED_FORMATS = {
    "Project": ["pdf", "excel"],
    "Sprint": ["pdf", "excel"],
    "Team": ["pdf", "excel"],
    "Tasks": ["pdf", "excel"],
    "Executive": ["pdf", "ppt"]
}


def generate_ai_summary(
    project,
    tasks,
    sprints,
    report_type
):

    if not client:

        return (
            "AI summary is unavailable because "
            "OPENAI_API_KEY is not configured."
        )

    completed_tasks = len([
        task for task in tasks
        if task.status.lower() == "completed"
    ])

    total_story_points = sum(
        task.story_points or 0
        for task in tasks
    )

    prompt = f"""
You are an AI project management reporting assistant.

Generate a concise professional summary.

Report Type:
{report_type}

Project:
{project.name}

Project Type:
{project.project_type}

Methodology:
{project.methodology}

Status:
{project.status}

Priority:
{project.priority}

Total Tasks:
{len(tasks)}

Completed Tasks:
{completed_tasks}

Total Sprints:
{len(sprints)}

Total Story Points:
{total_story_points}

Include:

1. Current project status
2. Important observations
3. Potential risks or issues
4. Recommended next steps

Do not invent information.
"""

    try:

        response = client.responses.create(
            model="gpt-5.6-luna",
            input=prompt
        )

        return response.output_text

    except Exception as e:

        print("REPORT AI ERROR:")
        print(str(e))

        return "AI summary could not be generated."


@router.post(
    "/generate",
    response_model=ReportResponse
)
def generate_report(
    request: ReportGenerateRequest,
    db: Session = Depends(get_db)
):

    project = (
        db.query(Project)
        .filter(
            Project.id == request.project_id
        )
        .first()
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    report_type = request.report_type

    report_format = request.format.lower()

    if report_type not in REPORT_NAMES:

        raise HTTPException(
            status_code=400,
            detail="Invalid report type"
        )

    if report_format not in ALLOWED_FORMATS[report_type]:

        raise HTTPException(
            status_code=400,
            detail=(
                f"{report_type} report does not "
                f"support {report_format} format."
            )
        )

    tasks = (
        db.query(Task)
        .filter(
            Task.project_id == project.id
        )
        .all()
    )

    sprints = (
        db.query(Sprint)
        .filter(
            Sprint.project_id == project.id
        )
        .all()
    )

    report_name = REPORT_NAMES[report_type]

    ai_summary = generate_ai_summary(
        project,
        tasks,
        sprints,
        report_name
    )

    safe_project_name = (
        project.name
        .replace(" ", "_")
        .replace("/", "_")
        .replace("\\", "_")
    )

    extension = (
        ".xlsx"
        if report_format == "excel"
        else ".pptx"
        if report_format == "ppt"
        else ".pdf"
    )

    file_name = (
        f"{safe_project_name}_"
        f"{report_type}_"
        f"{report_format}_"
        f"{project.id}_"
        f"{os.urandom(4).hex()}"
        f"{extension}"
    )

    file_path = os.path.join(
        REPORT_FOLDER,
        file_name
    )

    try:

        # Generate ONLY the selected format

        if report_format == "pdf":

            generate_pdf(
                file_path,
                project,
                tasks,
                sprints,
                report_name,
                ai_summary
            )

        elif report_format == "excel":

            generate_excel(
                file_path,
                project,
                tasks,
                sprints,
                report_name
            )

        elif report_format == "ppt":

            generate_ppt(
                file_path,
                project,
                tasks,
                sprints,
                ai_summary
            )

        new_report = Report(
            project_id=project.id,
            name=report_name,
            report_type=report_type,
            format=report_format,
            source="AI",
            status="Ready",
            created_by="AI Assistant",
            file_path=file_path,
            ai_summary=ai_summary
        )

        db.add(new_report)

        db.commit()

        db.refresh(new_report)

        return {
            "id": new_report.id,
            "project_id": new_report.project_id,
            "name": new_report.name,
            "report_type": new_report.report_type,
            "format": new_report.format,
            "source": new_report.source,
            "status": new_report.status,
            "created_by": new_report.created_by,
            "ai_summary": new_report.ai_summary,
            "created_at": (
                new_report.created_at.isoformat()
                if new_report.created_at
                else None
            )
        }

    except Exception as e:

        db.rollback()

        print("REPORT GENERATION ERROR:")
        print(str(e))

        raise HTTPException(
            status_code=500,
            detail=f"Unable to generate report: {str(e)}"
        )


@router.post(
    "/upload",
    response_model=ReportResponse
)
async def upload_report(
    project_id: int = Form(...),
    report_type: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    project = (
        db.query(Project)
        .filter(
            Project.id == project_id
        )
        .first()
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    extension = os.path.splitext(
        file.filename
    )[1].lower()

    extension_map = {
        ".pdf": "pdf",
        ".xlsx": "excel",
        ".xls": "excel",
        ".pptx": "ppt"
    }

    if extension not in extension_map:

        raise HTTPException(
            status_code=400,
            detail=(
                "Only PDF, Excel and "
                "PowerPoint reports are supported."
            )
        )

    report_format = extension_map[extension]

    if report_type not in REPORT_NAMES:

        raise HTTPException(
            status_code=400,
            detail="Invalid report type"
        )

    os.makedirs(
        REPORT_FOLDER,
        exist_ok=True
    )

    safe_filename = (
        file.filename
        .replace("/", "_")
        .replace("\\", "_")
    )

    unique_name = (
        f"manual_"
        f"{project_id}_"
        f"{os.urandom(4).hex()}_"
        f"{safe_filename}"
    )

    file_path = os.path.join(
        REPORT_FOLDER,
        unique_name
    )

    try:

        file_content = await file.read()

        with open(
            file_path,
            "wb"
        ) as output_file:

            output_file.write(
                file_content
            )

        new_report = Report(
            project_id=project.id,
            name=file.filename,
            report_type=report_type,
            format=report_format,
            source="Manual",
            status="Ready",
            created_by="User",
            file_path=file_path,
            ai_summary=None
        )

        db.add(new_report)

        db.commit()

        db.refresh(new_report)

        return {
            "id": new_report.id,
            "project_id": new_report.project_id,
            "name": new_report.name,
            "report_type": new_report.report_type,
            "format": new_report.format,
            "source": new_report.source,
            "status": new_report.status,
            "created_by": new_report.created_by,
            "ai_summary": None,
            "created_at": (
                new_report.created_at.isoformat()
                if new_report.created_at
                else None
            )
        }

    except Exception as e:

        db.rollback()

        if os.path.exists(file_path):
            os.remove(file_path)

        print("MANUAL REPORT UPLOAD ERROR:")
        print(str(e))

        raise HTTPException(
            status_code=500,
            detail=f"Unable to upload report: {str(e)}"
        )


@router.get("/")
def get_reports(
    project_id: int | None = None,
    db: Session = Depends(get_db)
):

    query = db.query(Report)

    if project_id is not None:
        query = query.filter(
            Report.project_id == project_id
        )

    reports = (
        query
        .order_by(Report.created_at.desc())
        .all()
    )

    return [
        {
            "id": report.id,
            "project_id": report.project_id,
            "name": report.name,
            "report_type": report.report_type,
            "format": report.format,
            "source": report.source,
            "status": report.status,
            "created_by": report.created_by,
            "ai_summary": report.ai_summary,
            "created_at": (
                report.created_at.isoformat()
                if report.created_at
                else None
            )
        }
        for report in reports
    ]


@router.get("/{report_id}")
def get_report(
    report_id: int,
    db: Session = Depends(get_db)
):

    report = (
        db.query(Report)
        .filter(
            Report.id == report_id
        )
        .first()
    )

    if not report:

        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return {
        "id": report.id,
        "project_id": report.project_id,
        "name": report.name,
        "type": report.report_type,
        "format": report.format,
        "source": report.source,
        "status": report.status,
        "createdBy": report.created_by,
        "ai_summary": report.ai_summary,
        "created_at": (
            report.created_at.isoformat()
            if report.created_at
            else None
        )
    }


@router.get("/{report_id}/download")
def download_report(
    report_id: int,
    db: Session = Depends(get_db)
):

    report = (
        db.query(Report)
        .filter(
            Report.id == report_id
        )
        .first()
    )

    if not report:

        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    if not os.path.exists(report.file_path):

        raise HTTPException(
            status_code=404,
            detail="Report file does not exist"
        )

    media_types = {
        "pdf": "application/pdf",
        "excel": (
            "application/vnd.openxmlformats-officedocument."
            "spreadsheetml.sheet"
        ),
        "ppt": (
            "application/vnd.openxmlformats-officedocument."
            "presentationml.presentation"
        )
    }

    return FileResponse(
        report.file_path,
        media_type=media_types.get(
            report.format,
            "application/octet-stream"
        ),
        filename=os.path.basename(
            report.file_path
        )
    )