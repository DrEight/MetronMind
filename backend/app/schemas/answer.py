from typing import Any, Literal, Optional
from uuid import UUID

from pydantic import BaseModel, field_validator


class AnswerBatch(BaseModel):
    answers: dict[str, Literal["A", "B", "C"]]

    @field_validator("answers")
    @classmethod
    def validate_question_keys(
        cls, v: dict[str, str]
    ) -> dict[str, str]:
        for key in v:
            try:
                q_id = int(key)
            except ValueError:
                raise ValueError(f"Question key must be a numeric string, got '{key}'")
            if not (1 <= q_id <= 256):
                raise ValueError(
                    f"Question id must be between 1 and 256, got {q_id}"
                )
        return v


class SubmitResponse(BaseModel):
    assessment_id: UUID
    status: str
    message: str
    result: Optional[dict[str, Any]] = None
