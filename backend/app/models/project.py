from sqlalchemy import Column, Integer, String, Text, Date, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(150), nullable=False)

    description = Column(Text, nullable=True)

    project_type = Column(String(50), nullable=False)

    methodology = Column(String(30), nullable=False)

    start_date = Column(Date, nullable=True)

    target_end_date = Column(Date, nullable=True)

    priority = Column(String(20), nullable=False, default="Medium")

    status = Column(String(20), nullable=False, default="Planning")

    generate_ai_plan = Column(Boolean, nullable=False, default=True)

    owner_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )