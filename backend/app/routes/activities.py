from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.activity import Activity
from app.schemas.activity import ActivityResponse
from app.utils.jwt import get_current_user
from app.models.user import User


router = APIRouter(
    prefix="/api/activities",
    tags=["Activities"]
)


@router.get("/recent", response_model=list[ActivityResponse])
def get_recent_activities(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    activities = (
        db.query(Activity)
        .filter(Activity.user_id == current_user.id)
        .order_by(Activity.created_at.desc())
        .limit(3)
        .all()
    )

    return activities