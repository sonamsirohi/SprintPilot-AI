from sqlalchemy import (
    Column,
    Integer,
    Float,
    ForeignKey,
    DateTime
)
from sqlalchemy.sql import func

from app.database import Base


class SprintMember(Base):
    __tablename__ = "sprint_members"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    sprint_id = Column(
        Integer,
        ForeignKey("sprints.id"),
        nullable=False
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    available_hours = Column(
        Float,
        nullable=False,
        default=40
    )

    planned_hours = Column(
        Float,
        nullable=False,
        default=0
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )