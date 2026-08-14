import uuid
from datetime import datetime

from sqlalchemy import String, DateTime, SmallInteger, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Result(Base):
    __tablename__ = "results"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    assessment_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("assessments.id"),
        nullable=False,
        unique=True,
    )
    score_sch: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    score_sti: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    score_mot: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    score_cdf: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    score_eff: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    score_efx: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    score_qnr: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    score_qlr: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    score_svi: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    score_par: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    total_questions_answered: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    scored_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, default=datetime.utcnow
    )

    # Relationships
    assessment: Mapped["Assessment"] = relationship(  # noqa: F821
        "Assessment", back_populates="result"
    )
