from uuid import UUID

from pydantic import BaseModel, EmailStr


class CandidateSessionRead(BaseModel):
    assessment_id: UUID
    candidate_name: str
    candidate_email: EmailStr
    title: str
    status: str
    answered_question_ids: list[int]
    total_questions: int = 256
