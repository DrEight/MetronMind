from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ResultRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    assessment_id: UUID
    score_sch: int
    score_sti: int
    score_mot: int
    score_cdf: int
    score_eff: int
    score_efx: int
    score_qnr: int
    score_qlr: int
    score_svi: int
    score_par: int
    total_questions_answered: int
    scored_at: datetime

    # Joined from assessment
    lmp_leadership: Optional[int] = None
    lmp_maturita: Optional[int] = None
    lmp_potenziale_crescita: Optional[int] = None
