from sqlalchemy import Column, Integer, String, Text, Date, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base

class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False
    )

    requirement_id = Column(
        Integer,
        ForeignKey("requirements.id"),
        nullable=True
    )

    assignee_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    status = Column(
        String(30),
        nullable=False,
        default="To Do"
    )

    priority = Column(
        String(20),
        nullable=False,
        default="Medium"
    )

    due_date = Column(
        Date,
        nullable=True
    )

    story_points = Column(
        Integer,
        nullable=True
    )

    sprint = Column(
        String(50),
        nullable=True,
        default="Backlog"
    )

    enhance_with_ai = Column(
        Boolean,
        nullable=False,
        default=True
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