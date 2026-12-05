from fastapi import FastAPI
from sqlalchemy import text

from app.database import engine, Base
from app.models.user import User
from app.routes.auth import router as auth_router
from fastapi.middleware.cors import CORSMiddleware
from app.routes.project import router as project_router
from app.routes.tasks import router as task_router
from app.routes.users import router as user_router
from app.models.sprint import Sprint
from app.routes.sprints import router as sprint_router
from app.models.sprint_member import SprintMember
from app.routes.sprint_members import router as sprint_member_router
from app.routes.ai import router as ai_router
from app.routes.ai_assistant import router as ai_assistant_router
from app.models.document import Document, DocumentChunk
from app.models.report import Report
from app.routes.reports import router as reports_router
from app.models.requirement import Requirement
from app.routes.requirements import router as requirement_router
from app.models.meeting import Meeting, MeetingParticipant
from app.routes.meetings import router as meetings_router
from app.routes.activities import router as activities_router
from app.routes.dashboard import router as dashboard_router

app = FastAPI(
    title="SprintPilot AI API",
    description="AI-powered project management backend",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4200",
        "http://127.0.0.1:4200",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(project_router)
app.include_router(task_router)
app.include_router(user_router)
app.include_router(sprint_router)
app.include_router(sprint_member_router)
app.include_router(ai_router)
app.include_router(ai_assistant_router)
app.include_router(reports_router)
app.include_router(requirement_router)
app.include_router(meetings_router)
app.include_router(activities_router)
app.include_router(dashboard_router)

@app.get("/")
def root():
    return {
        "message": "SprintPilot AI API is running"
    }

@app.get("/api/health")
def health_check():
    try:
        with engine.connect() as connection: connection.execute(text("SELECT 1"))
        return {
            "status": "healthy",
            "database": "connected"
        }

    except Exception as e:

        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e)
        }


