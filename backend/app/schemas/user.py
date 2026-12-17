from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr


class UserCreate(BaseModel):
    email: EmailStr
    password: Optional[str] = None
    full_name: str
    role: str  # 'admin' | 'manager' | 'user'
    manager_id: Optional[UUID] = None


class TeamMemberCreate(BaseModel):
    email: EmailStr
    full_name: str


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    full_name: str
    role: str
    is_active: bool
    must_change_password: bool = False
    manager_id: Optional[UUID] = None
    created_at: datetime


class UserCreatedResponse(UserRead):
    temporary_password: str


class TeamMemberRead(UserRead):
    latest_assessment_id: Optional[UUID] = None
    latest_assessment_status: Optional[str] = None
    latest_assessment_date: Optional[datetime] = None
    completed_tests_count: int = 0


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    is_active: Optional[bool] = None
