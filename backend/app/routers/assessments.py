import secrets
from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.dependencies import get_current_user, require_role
from app.models.assessment import Assessment
from app.models.candidate_session import CandidateSession
from app.models.user import User
from app.schemas.assessment import AssessmentCreate, AssessmentRead, LMPUpdate
from app.services.email_service import send_magic_link

router = APIRouter(prefix="/assessments", tags=["assessments"])

_manager_dep = require_role("admin", "manager")

TOKEN_EXPIRY_DAYS = 30


def _build_magic_link(token: str) -> str:
    return f"{settings.FRONTEND_URL}/assessment?t={token}"


async def _get_owned_assessment(
    assessment_id: UUID,
    current_user: User,
    db: AsyncSession,
) -> Assessment:
    """Fetch an assessment and verify the caller owns it (or is admin)."""
    result = await db.execute(
        select(Assessment).where(Assessment.id == str(assessment_id))
    )
    assessment = result.scalar_one_or_none()
    if assessment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Assessment not found"
        )
    if current_user.role != "admin" and assessment.manager_id != str(current_user.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )
    return assessment


@router.get("", response_model=list[AssessmentRead])
async def list_assessments(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    _role: User = Depends(_manager_dep),
) -> list[AssessmentRead]:
    if current_user.role == "admin":
        result = await db.execute(select(Assessment))
    else:
        result = await db.execute(
            select(Assessment).where(Assessment.manager_id == str(current_user.id))
        )
    return result.scalars().all()


@router.post("", response_model=AssessmentRead, status_code=status.HTTP_201_CREATED)
async def create_assessment(
    body: AssessmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    _role: User = Depends(_manager_dep),
) -> AssessmentRead:
    assessment = Assessment(
        manager_id=str(current_user.id),
        title=body.title,
        candidate_email=body.candidate_email,
        candidate_name=body.candidate_name,
        status="invited",
    )
    db.add(assessment)
    await db.flush()

    # Generate magic-link token
    token = secrets.token_hex(64)  # 128-char hex string
    expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(
        days=TOKEN_EXPIRY_DAYS
    )
    session = CandidateSession(
        assessment_id=assessment.id,
        token=token,
        token_expires_at=expires_at,
    )
    db.add(session)
    await db.flush()

    magic_link = _build_magic_link(token)
    await send_magic_link(
        candidate_email=body.candidate_email,
        candidate_name=body.candidate_name,
        magic_link=magic_link,
    )

    await db.refresh(assessment)
    return assessment


@router.get("/{assessment_id}", response_model=AssessmentRead)
async def get_assessment(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    _role: User = Depends(_manager_dep),
) -> AssessmentRead:
    return await _get_owned_assessment(assessment_id, current_user, db)


@router.delete("/{assessment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_assessment(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    _role: User = Depends(_manager_dep),
) -> None:
    assessment = await _get_owned_assessment(assessment_id, current_user, db)
    await db.delete(assessment)


@router.patch("/{assessment_id}/lmp", response_model=AssessmentRead)
async def update_lmp(
    assessment_id: UUID,
    body: LMPUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    _role: User = Depends(_manager_dep),
) -> AssessmentRead:
    assessment = await _get_owned_assessment(assessment_id, current_user, db)
    assessment.lmp_leadership = body.lmp_leadership
    assessment.lmp_maturita = body.lmp_maturita
    assessment.lmp_potenziale_crescita = body.lmp_potenziale_crescita
    assessment.updated_at = datetime.utcnow()
    db.add(assessment)
    await db.flush()
    await db.refresh(assessment)
    return assessment


@router.post("/{assessment_id}/resend-invite", status_code=status.HTTP_200_OK)
async def resend_invite(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    _role: User = Depends(_manager_dep),
) -> dict:
    assessment = await _get_owned_assessment(assessment_id, current_user, db)

    # Fetch existing candidate session
    cs_result = await db.execute(
        select(CandidateSession).where(
            CandidateSession.assessment_id == str(assessment_id)
        )
    )
    session = cs_result.scalar_one_or_none()
    if session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No candidate session found for this assessment",
        )

    magic_link = _build_magic_link(session.token)
    await send_magic_link(
        candidate_email=assessment.candidate_email,
        candidate_name=assessment.candidate_name,
        magic_link=magic_link,
    )
    return {"message": "Invitation email resent successfully"}
