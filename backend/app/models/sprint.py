from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    Date,
    Boolean,
    DateTime
)
from sqlalchemy.sql import func

from app.database import Base


class Sprint(Base):
    __tablename__ = "sprints"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False
    )

    name = Column(
        String(100),
        nullable=False
    )

    duration = Column(
        String(50),
        nullable=False,
        default="2 Weeks"
    )

    start_date = Column(
        Date,
        nullable=False
    )

    end_date = Column(
        Date,
        nullable=True
    )

    goal = Column(
        Text,
        nullable=False
    )

    planned_story_points = Column(
        Integer,
        nullable=True
    )

    status = Column(
        String(30),
        nullable=False,
        default="Planned"
    )

    is_active = Column(
        Boolean,
        nullable=False,
        default=False
    )

    generate_ai_plan = Column(
        Boolean,
        nullable=False,
        default=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )