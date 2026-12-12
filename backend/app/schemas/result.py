from datetime import datetime
from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel


class TraitAnalysisRead(BaseModel):
    score: int
    zone: Literal["out_point", "stress_zone", "strength_point"]
    zone_label: str
    out_point_limit: int
    strength_threshold: int
    schematicita_delta: int


class ProfileAnalysisRead(BaseModel):
    model: str
    schematicita_threshold: int
    out_point_limit: int
    traits: dict[str, TraitAnalysisRead]
    out_points: list[str]
    stress_zone: list[str]
    strength_points: list[str]


class ResultRead(BaseModel):
    assessment_id: UUID
    assessment_type: str
    nominativo: str
    data: str
    scores: dict[str, int]
    profile_analysis: ProfileAnalysisRead
    total_questions_answered: int
    scored_at: datetime
    leadership: Optional[int] = None
    maturita: Optional[int] = None
    potenziale_crescita: Optional[int] = None
