from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, model_validator


class AssessmentCreate(BaseModel):
    title: str
    candidate_email: EmailStr
    candidate_name: str


class AssessmentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    manager_id: UUID
    title: str
    candidate_email: EmailStr
    candidate_name: str
    assessment_type: str
    owner_name: Optional[str] = None
    owner_email: Optional[EmailStr] = None
    owner_role: Optional[str] = None
    lmp_leadership: Optional[int] = None
    lmp_maturita: Optional[int] = None
    lmp_potenziale_crescita: Optional[int] = None
    status: str
    created_at: datetime


class AssessmentSession(BaseModel):
    assessment: AssessmentRead
    answers: dict[str, str]


class LMPUpdate(BaseModel):
    lmp_leadership: int
    lmp_maturita: int
    lmp_potenziale_crescita: int

    @model_validator(mode="after")
    def validate_lmp_sum(self) -> "LMPUpdate":
        values = [self.lmp_leadership, self.lmp_maturita, self.lmp_potenziale_crescita]
        for v in values:
            if not (0 <= v <= 100):
                raise ValueError("Each LMP value must be between 0 and 100")
        if sum(values) != 100:
            raise ValueError(
                f"LMP values must sum to 100, got {sum(values)}"
            )
        return self
