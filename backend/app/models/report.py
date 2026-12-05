from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False
    )

    name = Column(
        String(200),
        nullable=False
    )

    report_type = Column(
        String(50),
        nullable=False
    )

    format = Column(
        String(20),
        nullable=False
    )

    source = Column(
        String(30),
        nullable=False,
        default="AI"
    )

    status = Column(
        String(30),
        nullable=False,
        default="Ready"
    )

    created_by = Column(
        String(150),
        nullable=False,
        default="AI Assistant"
    )

    file_path = Column(
        String(500),
        nullable=False
    )

    ai_summary = Column(
        Text,
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )