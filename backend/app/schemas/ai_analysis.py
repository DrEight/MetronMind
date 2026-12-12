from datetime import datetime

from pydantic import BaseModel, Field


class AIAnalysisRead(BaseModel):
    content: str
    model: str
    generated_at: datetime


class ChatMessageRead(BaseModel):
    role: str
    content: str
    created_at: datetime


class ChatMessageCreate(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
