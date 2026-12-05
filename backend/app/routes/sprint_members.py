from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.sprint import Sprint
from app.models.user import User
from app.models.sprint_member import SprintMember
from app.schemas.sprint_member import (
    SprintMemberCreate,
    SprintMemberResponse
)


router = APIRouter(
    prefix="/api/sprint-members",
    tags=["Sprint Members"]
)


@router.post(
    "/",
    response_model=SprintMemberResponse
)
def add_sprint_member(
    member_data: SprintMemberCreate,
    db: Session = Depends(get_db)
):

    sprint = db.query(Sprint).filter(
        Sprint.id == member_data.sprint_id
    ).first()

    if not sprint:
        raise HTTPException(
            status_code=404,
            detail="Sprint not found"
        )

    user = db.query(User).filter(
        User.id == member_data.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    existing_member = db.query(SprintMember).filter(
        SprintMember.sprint_id == member_data.sprint_id,
        SprintMember.user_id == member_data.user_id
    ).first()

    if existing_member:
        raise HTTPException(
            status_code=400,
            detail="User is already added to this sprint"
        )

    new_member = SprintMember(
        sprint_id=member_data.sprint_id,
        user_id=member_data.user_id,
        available_hours=member_data.available_hours,
        planned_hours=0
    )

    db.add(new_member)
    db.commit()
    db.refresh(new_member)

    return {
        "id": new_member.id,
        "sprint_id": new_member.sprint_id,
        "user_id": new_member.user_id,
        "user_name": user.name,
        "user_email": user.email,
        "available_hours": new_member.available_hours,
        "planned_hours": new_member.planned_hours,
        "created_at": new_member.created_at
    }


@router.get(
    "/sprint/{sprint_id}",
    response_model=list[SprintMemberResponse]
)
def get_sprint_members(
    sprint_id: int,
    db: Session = Depends(get_db)
):

    sprint = db.query(Sprint).filter(
        Sprint.id == sprint_id
    ).first()

    if not sprint:
        raise HTTPException(
            status_code=404,
            detail="Sprint not found"
        )

    members = (
        db.query(
            SprintMember,
            User.name.label("user_name"),
            User.email.label("user_email")
        )
        .join(
            User,
            SprintMember.user_id == User.id
        )
        .filter(
            SprintMember.sprint_id == sprint_id
        )
        .order_by(User.name.asc())
        .all()
    )

    result = []

    for member, user_name, user_email in members:

        result.append({
            "id": member.id,
            "sprint_id": member.sprint_id,
            "user_id": member.user_id,
            "user_name": user_name,
            "user_email": user_email,
            "available_hours": member.available_hours,
            "planned_hours": member.planned_hours,
            "created_at": member.created_at
        })

    return result

@router.put(
    "/{member_id}",
    response_model=SprintMemberResponse
)
def update_sprint_member(
    member_id: int,
    available_hours: float,
    db: Session = Depends(get_db)
):

    member = db.query(SprintMember).filter(
        SprintMember.id == member_id
    ).first()

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Sprint member not found"
        )

    if available_hours < 0:
        raise HTTPException(
            status_code=400,
            detail="Available hours cannot be negative"
        )

    member.available_hours = available_hours

    db.commit()
    db.refresh(member)

    user = db.query(User).filter(
        User.id == member.user_id
    ).first()

    return {
        "id": member.id,
        "sprint_id": member.sprint_id,
        "user_id": member.user_id,
        "user_name": user.name,
        "user_email": user.email,
        "available_hours": member.available_hours,
        "planned_hours": member.planned_hours,
        "created_at": member.created_at
    }