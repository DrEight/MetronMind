import secrets
from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.dependencies import get_current_user, require_role
from app.models.assessment import Assessment
from app.models.candidate_session import CandidateSession
from app.models.user import User
from app.schemas.answer import AnswerBatch, SubmitResponse
from app.schemas.assessment import AssessmentCreate, AssessmentRead, AssessmentSession, LMPUpdate
from app.services import assessment_service, question_service
from app.services.email_service import send_magic_link

router = APIRouter(prefix="/assessments", tags=["assessments"])

_manager_dep = require_role("admin", "manager")

TOKEN_EXPIRY_DAYS = 30


def _build_magic_link(token: str) -> str:
    return f"{settings.FRONTEND_URL}/assessment?t={token}"


def _can_access_assessment(assessment: Assessment, owner: User, current_user: User) -> bool:
    if current_user.role == "admin":
        return True
    if assessment.manager_id == str(current_user.id):
        return True
    if current_user.role == "manager" and owner.manager_id == str(current_user.id):
        return True
    return False


async def _get_accessible_assessment(
    assessment_id: UUID,
    current_user: User,
    db: AsyncSession,
) -> tuple[Assessment, User]:
    """Fetch an assessment and its owner, enforcing role/team visibility."""
    result = await db.execute(
        select(Assessment, User)
        .join(User, Assessment.manager_id == User.id)
        .where(Assessment.id == str(assessment_id))
    )
    row = result.first()
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Assessment not found"
        )
    assessment, owner = row
    if not _can_access_assessment(assessment, owner, current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )
    return assessment, owner


def _read(assessment: Assessment, owner: User) -> AssessmentRead:
    return AssessmentRead.model_validate(
        {
            **{c.name: getattr(assessment, c.name) for c in assessment.__table__.columns},
            "owner_name": owner.full_name,
            "owner_email": owner.email,
            "owner_role": owner.role,
        }
    )


@router.get("", response_model=list[AssessmentRead])
async def list_assessments(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[AssessmentRead]:
    stmt = select(Assessment, User).join(User, Assessment.manager_id == User.id)
    if current_user.role == "admin":
        pass
    elif current_user.role == "manager":
        stmt = stmt.where(
            or_(
                Assessment.manager_id == str(current_user.id),
                User.manager_id == str(current_user.id),
            )
        )
    else:
        stmt = stmt.where(Assessment.manager_id == str(current_user.id))

    result = await db.execute(stmt.order_by(Assessment.created_at.desc()))
    return [_read(assessment, owner) for assessment, owner in result.all()]


@router.post("", response_model=AssessmentRead, status_code=status.HTTP_201_CREATED)
async def create_assessment(
    body: AssessmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(_manager_dep),
) -> AssessmentRead:
    assessment = Assessment(
        manager_id=str(current_user.id),
        title=body.title,
        candidate_email=body.candidate_email,
        candidate_name=body.candidate_name,
        assessment_type="invited",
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
    return _read(assessment, current_user)


@router.post("/self", response_model=AssessmentSession)
async def get_or_create_self_assessment(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AssessmentSession:
    active = await db.execute(
        select(Assessment)
        .where(
            Assessment.manager_id == str(current_user.id),
            Assessment.assessment_type == "self",
            Assessment.status.in_(["invited", "in_progress"]),
        )
        .order_by(Assessment.created_at.desc())
    )
    assessment = active.scalars().first()
    if assessment is None:
        assessment = Assessment(
            manager_id=str(current_user.id),
            title=f"Test personale - {datetime.now().strftime('%d/%m/%Y')}",
            candidate_email=current_user.email,
            candidate_name=current_user.full_name,
            assessment_type="self",
            status="in_progress",
        )
        db.add(assessment)
        await db.flush()
    answers = await assessment_service.load_answers(db, assessment.id)
    return AssessmentSession(assessment=_read(assessment, current_user), answers=answers)


async def _get_self_assessment(
    assessment_id: UUID, current_user: User, db: AsyncSession
) -> Assessment:
    assessment, _owner = await _get_accessible_assessment(assessment_id, current_user, db)
    if assessment.assessment_type != "self" or assessment.manager_id != str(current_user.id):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not your personal assessment")
    return assessment


@router.get("/{assessment_id}/questions")
async def get_self_questions(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    assessment = await _get_self_assessment(assessment_id, current_user, db)
    if assessment.status == "scored":
        raise HTTPException(status.HTTP_409_CONFLICT, "Assessment already completed")
    return question_service.get_question_map()


@router.put("/{assessment_id}/answers")
async def save_self_answers(
    assessment_id: UUID,
    body: AnswerBatch,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    assessment = await _get_self_assessment(assessment_id, current_user, db)
    await assessment_service.save_answers(db, assessment, body.answers)
    return {"message": f"Saved {len(body.answers)} answers"}


@router.post("/{assessment_id}/submit", response_model=SubmitResponse)
async def submit_self_assessment(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubmitResponse:
    assessment = await _get_self_assessment(assessment_id, current_user, db)
    payload = await assessment_service.submit(db, assessment)
    return SubmitResponse(
        assessment_id=assessment_id,
        status="scored",
        message="Assessment submitted and scored successfully",
        result=payload,
    )


@router.get("/{assessment_id}", response_model=AssessmentRead)
async def get_assessment(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AssessmentRead:
    assessment, owner = await _get_accessible_assessment(assessment_id, current_user, db)
    return _read(assessment, owner)


@router.delete("/{assessment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_assessment(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(_manager_dep),
) -> None:
    assessment, _owner = await _get_accessible_assessment(assessment_id, current_user, db)
    await db.delete(assessment)


@router.patch("/{assessment_id}/lmp", response_model=AssessmentRead)
async def update_lmp(
    assessment_id: UUID,
    body: LMPUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(_manager_dep),
) -> AssessmentRead:
    assessment, owner = await _get_accessible_assessment(assessment_id, current_user, db)
    assessment.lmp_leadership = body.lmp_leadership
    assessment.lmp_maturita = body.lmp_maturita
    assessment.lmp_potenziale_crescita = body.lmp_potenziale_crescita
    assessment.updated_at = datetime.utcnow()
    db.add(assessment)
    await db.flush()
    await db.refresh(assessment)
    return _read(assessment, owner)


@router.post("/{assessment_id}/resend-invite", status_code=status.HTTP_200_OK)
async def resend_invite(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(_manager_dep),
) -> dict:
    assessment, _owner = await _get_accessible_assessment(assessment_id, current_user, db)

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
