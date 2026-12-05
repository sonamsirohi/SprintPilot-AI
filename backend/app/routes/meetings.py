from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from openai import OpenAI

import os
import json

from app.database import get_db
from app.models.meeting import Meeting, MeetingParticipant
from app.models.project import Project
from app.models.user import User
from app.schemas.meeting import MeetingCreate, MeetingSummaryRequest
from datetime import datetime, timedelta


router = APIRouter(
    prefix="/api/meetings",
    tags=["Meetings"]
)

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY")
)


def meeting_response(meeting, db):
    participants = (
        db.query(
            User.id,
            User.name,
            User.email
        )
        .join(
            MeetingParticipant,
            MeetingParticipant.user_id == User.id
        )
        .filter(
            MeetingParticipant.meeting_id == meeting.id
        )
        .all()
    )

    return {
        "id": meeting.id,
        "title": meeting.title,
        "project_id": meeting.project_id,
        "meeting_type": meeting.meeting_type,
        "meeting_date": meeting.meeting_date,
        "meeting_time": meeting.meeting_time,
        "duration": meeting.duration,
        "meeting_link": meeting.meeting_link,
        "agenda": meeting.agenda,
        "ai_enabled": meeting.ai_enabled,
        "status": meeting.status,
        "summary": meeting.summary,
        "decisions": meeting.decisions,
        "action_items": meeting.action_items,
        "created_by": meeting.created_by,
        "created_at": meeting.created_at,
        "participants": [
            {
                "id": user.id,
                "name": user.name,
                "email": user.email
            }
            for user in participants
        ]
    }


@router.post("/")
def create_meeting(
    meeting_data: MeetingCreate,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == meeting_data.project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    creator = db.query(User).order_by(
        User.id.asc()
    ).first()

    if not creator:
        raise HTTPException(
            status_code=500,
            detail="No users available"
        )

    meeting = Meeting(
        title=meeting_data.title,
        project_id=meeting_data.project_id,
        meeting_type=meeting_data.meeting_type,
        meeting_date=meeting_data.meeting_date,
        meeting_time=meeting_data.meeting_time,
        duration=meeting_data.duration,
        meeting_link=meeting_data.meeting_link,
        agenda=meeting_data.agenda,
        ai_enabled=meeting_data.ai_enabled,
        status="Upcoming",
        created_by=creator.id
    )

    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    # Add creator automatically
    participant_ids = set(meeting_data.participant_ids)
    participant_ids.add(creator.id)

    for user_id in participant_ids:
        user = db.query(User).filter(
            User.id == user_id
        ).first()

        if user:
            participant = MeetingParticipant(
                meeting_id=meeting.id,
                user_id=user.id
            )

            db.add(participant)

    db.commit()

    return meeting_response(meeting, db)


@router.get("/")
def get_meetings(
    project_id: int | None = None,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    limit = min(limit, 50)

    query = db.query(Meeting)

    if project_id:
        query = query.filter(
            Meeting.project_id == project_id
        )

    meetings = query.order_by(
        Meeting.meeting_date.desc(),
        Meeting.meeting_time.desc()
    ).limit(limit).all()

    changed = False

    for meeting in meetings:
        old_status = meeting.status

        update_meeting_status(meeting)

        if old_status != meeting.status:
            changed = True

    if changed:
        db.commit()

    return [
        meeting_response(meeting, db)
        for meeting in meetings
    ]


@router.get("/latest")
def get_latest_meetings(
    project_id: int | None = None,
    db: Session = Depends(get_db)
):
    query = db.query(Meeting)

    if project_id:
        query = query.filter(
            Meeting.project_id == project_id
        )

    meetings = query.order_by(
        Meeting.meeting_date.desc(),
        Meeting.meeting_time.desc()
    ).limit(2).all()

    changed = False

    for meeting in meetings:
        old_status = meeting.status

        update_meeting_status(meeting)

        if old_status != meeting.status:
            changed = True

    if changed:
        db.commit()

    return [
        meeting_response(meeting, db)
        for meeting in meetings
    ]


@router.get("/{meeting_id}")
def get_meeting(
    meeting_id: int,
    db: Session = Depends(get_db)
):
    meeting = db.query(Meeting).filter(
        Meeting.id == meeting_id
    ).first()

    if not meeting:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    old_status = meeting.status

    update_meeting_status(meeting)

    if old_status != meeting.status:
        db.commit()

    return meeting_response(meeting, db)


@router.post("/{meeting_id}/join")
def join_meeting(
    meeting_id: int,
    user_id: int,
    db: Session = Depends(get_db)
):
    meeting = db.query(Meeting).filter(
        Meeting.id == meeting_id
    ).first()

    if not meeting:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    participant = db.query(MeetingParticipant).filter(
        MeetingParticipant.meeting_id == meeting_id,
        MeetingParticipant.user_id == user_id
    ).first()

    if not participant:
        raise HTTPException(
            status_code=403,
            detail="You are not a participant of this meeting"
        )

    participant.joined_at = datetime.utcnow()

    meeting.status = "In Progress"

    db.commit()

    return {
        "message": "Meeting joined successfully",
        "meeting_link": meeting.meeting_link,
        "meeting_id": meeting.id
    }


@router.post("/{meeting_id}/complete")
def complete_meeting(
    meeting_id: int,
    db: Session = Depends(get_db)
):
    meeting = db.query(Meeting).filter(
        Meeting.id == meeting_id
    ).first()

    if not meeting:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    meeting.status = "Completed"

    db.commit()

    return {
        "message": "Meeting marked as completed",
        "status": meeting.status
    }


@router.post("/{meeting_id}/summarize")
def summarize_meeting(
    meeting_id: int,
    summary_data: MeetingSummaryRequest,
    db: Session = Depends(get_db)
):
    meeting = db.query(Meeting).filter(
        Meeting.id == meeting_id
    ).first()

    if not meeting:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    if not meeting.ai_enabled:
        raise HTTPException(
            status_code=400,
            detail="AI Meeting Assistant is disabled"
        )

    prompt = f"""
You are an AI meeting assistant.

Meeting title:
{meeting.title}

Meeting type:
{meeting.meeting_type}

Agenda:
{meeting.agenda or "No agenda provided"}

Meeting transcript:
{summary_data.transcript}

Analyze the meeting and return ONLY valid JSON.

Format:

{{
    "summary": "Short meeting summary",
    "decisions": [
        "Decision 1",
        "Decision 2"
    ],
    "action_items": [
        {{
            "task": "Action item",
            "owner": "Person or Unassigned"
        }}
    ]
}}

Rules:
- Do not invent information.
- Only use information present in the transcript.
- Keep the summary concise.
- Extract concrete decisions.
- Extract actionable follow-up items.
"""

    try:
        response = client.responses.create(
            model="gpt-5.6-luna",
            input=prompt
        )

        raw_output = response.output_text

        data = json.loads(raw_output)

        meeting.transcript = summary_data.transcript

        meeting.summary = data.get(
            "summary",
            ""
        )

        meeting.decisions = json.dumps(
            data.get("decisions", [])
        )

        meeting.action_items = json.dumps(
            data.get("action_items", [])
        )

        db.commit()
        db.refresh(meeting)

        return {
            "message": "Meeting summarized successfully",
            "meeting_id": meeting.id,
            "summary": meeting.summary,
            "decisions": data.get("decisions", []),
            "action_items": data.get("action_items", [])
        }

    except json.JSONDecodeError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="AI returned invalid summary data"
        )

    except Exception as e:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Unable to summarize meeting: {str(e)}"
        )

@router.delete("/{meeting_id}")
def delete_meeting(
    meeting_id: int,
    db: Session = Depends(get_db)
):
    meeting = db.query(Meeting).filter(
        Meeting.id == meeting_id
    ).first()

    if not meeting:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    db.delete(meeting)
    db.commit()

    return {
        "message": "Meeting deleted successfully",
        "meeting_id": meeting_id
    }

def update_meeting_status(meeting):
    now = datetime.now()

    meeting_start = datetime.combine(
        meeting.meeting_date,
        meeting.meeting_time
    )

    duration_minutes = 30

    if meeting.duration:
        try:
            duration_minutes = int(
                meeting.duration.split()[0]
            )
        except (ValueError, IndexError):
            duration_minutes = 30

    meeting_end = meeting_start + timedelta(
        minutes=duration_minutes
    )

    if now < meeting_start:
        meeting.status = "Upcoming"
    elif meeting_start <= now < meeting_end:
        meeting.status = "In Progress"
    else:
        meeting.status = "Completed"

    return meeting