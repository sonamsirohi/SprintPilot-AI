from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, or_

from app.database import get_db
from app.models.user import User
from app.models.task import Task
from app.models.activity import Activity
from app.utils.jwt import get_current_user

router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    active_tasks = (
        db.query(func.count(Task.id))
        .filter(
            Task.assignee_id == current_user.id,
            Task.status.notin_(["Completed", "Done"])
        )
        .scalar()
    )

    completed_tasks = (
        db.query(func.count(Task.id))
        .filter(
            Task.assignee_id == current_user.id,
            Task.status.in_(["Completed", "Done"])
        )
        .scalar()
    )

    ai_actions = (
        db.query(func.count(Activity.id))
        .filter(
            Activity.user_id == current_user.id,
            Activity.activity_type == "ai"
        )
        .scalar()
    )

    return {
        "active_tasks": active_tasks or 0,
        "ai_actions": ai_actions or 0,
        "completed": completed_tasks or 0
    }