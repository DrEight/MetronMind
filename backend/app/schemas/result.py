from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel


class ResultRead(BaseModel):
    assessment_id: UUID
    assessment_type: str
    nominativo: str
    data: str
    scores: dict[str, int]
    total_questions_answered: int
    scored_at: datetime
    leadership: Optional[int] = None
    maturita: Optional[int] = None
    potenziale_crescita: Optional[int] = None
