from sqlalchemy import Column, Integer, String, Text, Date, Time, DateTime, Boolean, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(200), nullable=False)

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False
    )

    meeting_type = Column(
        String(50),
        nullable=False
    )

    meeting_date = Column(
        Date,
        nullable=False
    )

    meeting_time = Column(
        Time,
        nullable=False
    )

    duration = Column(
        String(30),
        nullable=False,
        default="30 minutes"
    )

    meeting_link = Column(
        String(500),
        nullable=True
    )

    agenda = Column(
        Text,
        nullable=True
    )

    ai_enabled = Column(
        Boolean,
        nullable=False,
        default=True
    )

    status = Column(
        String(30),
        nullable=False,
        default="Upcoming"
    )

    transcript = Column(
        Text,
        nullable=True
    )

    summary = Column(
        Text,
        nullable=True
    )

    decisions = Column(
        Text,
        nullable=True
    )

    action_items = Column(
        Text,
        nullable=True
    )

    created_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )


class MeetingParticipant(Base):
    __tablename__ = "meeting_participants"

    id = Column(Integer, primary_key=True, index=True)

    meeting_id = Column(
        Integer,
        ForeignKey("meetings.id", ondelete="CASCADE"),
        nullable=False
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    joined_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )