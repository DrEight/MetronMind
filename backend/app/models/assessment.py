import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import String, DateTime, SmallInteger, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Assessment(Base):
    __tablename__ = "assessments"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    manager_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    candidate_email: Mapped[str] = mapped_column(String(254), nullable=False)
    candidate_name: Mapped[str] = mapped_column(String(200), nullable=False)
    assessment_type: Mapped[str] = mapped_column(
        String(20), nullable=False, default="invited"
    )  # 'invited' | 'self'

    lmp_leadership: Mapped[Optional[int]] = mapped_column(SmallInteger, nullable=True)
    lmp_maturita: Mapped[Optional[int]] = mapped_column(SmallInteger, nullable=True)
    lmp_potenziale_crescita: Mapped[Optional[int]] = mapped_column(
        SmallInteger, nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="invited"
    )  # 'invited','in_progress','submitted','scored'

    answers_blob_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, default=datetime.utcnow
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    manager: Mapped["User"] = relationship(  # noqa: F821
        "User", back_populates="assessments"
    )
    candidate_session: Mapped[Optional["CandidateSession"]] = relationship(  # noqa: F821
        "CandidateSession", back_populates="assessment", uselist=False,
        cascade="all, delete-orphan"
    )
    answers: Mapped[list["Answer"]] = relationship(  # noqa: F821
        "Answer", back_populates="assessment", cascade="all, delete-orphan"
    )
    result: Mapped[Optional["Result"]] = relationship(  # noqa: F821
        "Result", back_populates="assessment", uselist=False
    )
