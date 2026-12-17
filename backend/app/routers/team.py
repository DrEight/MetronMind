from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.dependencies import require_role
from app.models.assessment import Assessment
from app.models.user import User
from app.schemas.user import (
    TeamMemberCreate,
    TeamMemberRead,
    UserCreatedResponse,
    UserRead,
)
from app.services.auth_service import generate_temporary_password, hash_password
from app.services.email_service import send_account_invite

router = APIRouter(prefix="/team", tags=["team"])

_manager_dep = require_role("admin", "manager")


@router.get("", response_model=list[TeamMemberRead])
async def list_team_members(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(_manager_dep),
) -> list[TeamMemberRead]:
    """List team members belonging to the current manager (or all 'user' accounts for admin)."""
    if current_user.role == "admin":
        stmt = select(User).where(User.role == "user").order_by(User.created_at.desc())
    else:
        stmt = (
            select(User)
            .where(User.manager_id == str(current_user.id), User.role == "user")
            .order_by(User.created_at.desc())
        )
    members = (await db.execute(stmt)).scalars().all()
    if not members:
        return []

    member_ids = [m.id for m in members]
    assessments_res = await db.execute(
        select(Assessment)
        .where(Assessment.manager_id.in_(member_ids))
        .order_by(Assessment.created_at.desc())
    )
    assessments_by_user: dict[str, list[Assessment]] = {mid: [] for mid in member_ids}
    for a in assessments_res.scalars().all():
        assessments_by_user.setdefault(a.manager_id, []).append(a)

    output: list[TeamMemberRead] = []
    for member in members:
        member_assessments = assessments_by_user.get(member.id, [])
        scored = [a for a in member_assessments if a.status == "scored"]
        latest = scored[0] if scored else (member_assessments[0] if member_assessments else None)
        output.append(
            TeamMemberRead(
                **UserRead.model_validate(member).model_dump(),
                latest_assessment_id=latest.id if latest else None,
                latest_assessment_status=latest.status if latest else None,
                latest_assessment_date=latest.created_at if latest else None,
                completed_tests_count=len(scored),
            )
        )
    return output


@router.post("", response_model=UserCreatedResponse, status_code=status.HTTP_201_CREATED)
async def create_team_member(
    body: TeamMemberCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(_manager_dep),
) -> UserCreatedResponse:
    """Create a team member ('user' role) linked to the current manager."""
    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email già registrata sulla piattaforma",
        )

    temp_password = generate_temporary_password()
    member = User(
        email=body.email,
        hashed_password=hash_password(temp_password),
        full_name=body.full_name.strip(),
        role="user",
        must_change_password=True,
        manager_id=str(current_user.id),
    )
    db.add(member)
    await db.flush()
    await db.refresh(member)

    login_url = f"{settings.FRONTEND_URL.rstrip('/')}/login"
    await send_account_invite(
        email=member.email,
        full_name=member.full_name,
        temporary_password=temp_password,
        login_url=login_url,
        invited_by=current_user.full_name,
    )

    return UserCreatedResponse(
        **UserRead.model_validate(member).model_dump(),
        temporary_password=temp_password,
    )


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def deactivate_team_member(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(_manager_dep),
) -> None:
    """Soft-delete (deactivate) a team member owned by the current manager."""
    result = await db.execute(select(User).where(User.id == str(user_id)))
    member = result.scalar_one_or_none()
    if member is None or member.role != "user":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Membro del team non trovato",
        )
    if current_user.role != "admin" and member.manager_id != str(current_user.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accesso negato",
        )

    member.is_active = False
    member.updated_at = datetime.utcnow()
    db.add(member)
