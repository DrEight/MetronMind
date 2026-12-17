from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models.assessment import Assessment
from app.models.result import Result
from app.models.user import User
from app.schemas.ai_analysis import AIAnalysisRead, ChatMessageCreate, ChatMessageRead
from app.schemas.result import ResultRead
from app.services import ai_analysis_service, assessment_service
from app.services.openrouter_service import OpenRouterError

router = APIRouter(prefix="/results", tags=["results"])


def _can_access(assessment: Assessment, owner: User, current_user: User) -> bool:
    if current_user.role == "admin":
        return True
    if assessment.manager_id == str(current_user.id):
        return True
    if current_user.role == "manager" and owner.manager_id == str(current_user.id):
        return True
    return False


def _resolve_audience_and_lmp(
    assessment: Assessment, current_user: User
) -> tuple[str, bool]:
    """Return (ai_audience, include_lmp) based on caller role.

    Normal users ('user') ALWAYS receive the candidate-safe view and candidate AI
    audience (no LMP, no manager-only warnings, no agency_signal_v1).
    Managers and admins receive the manager audience and LMP for invited or team
    member assessments.
    """
    if current_user.role == "user":
        return "candidate", False
    include_lmp = (
        assessment.assessment_type == "invited"
        or assessment.manager_id != str(current_user.id)
    )
    return "manager", include_lmp


async def _get_accessible_assessment_and_result(
    db: AsyncSession, assessment_id: UUID, current_user: User
) -> tuple[Assessment, Result]:
    row = (
        await db.execute(
            select(Assessment, User)
            .join(User, Assessment.manager_id == User.id)
            .where(Assessment.id == str(assessment_id))
        )
    ).first()
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Assessment not found"
        )
    assessment, owner = row
    if not _can_access(assessment, owner, current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Access denied"
        )

    r_result = await db.execute(
        select(Result).where(Result.assessment_id == str(assessment_id))
    )
    result = r_result.scalar_one_or_none()
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Result not available yet — assessment has not been scored",
        )
    return assessment, result


@router.get("/{assessment_id}", response_model=ResultRead)
async def get_result(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ResultRead:
    assessment, result = await _get_accessible_assessment_and_result(
        db, assessment_id, current_user
    )
    _audience, include_lmp = _resolve_audience_and_lmp(assessment, current_user)
    return ResultRead.model_validate(
        assessment_service.result_payload(assessment, result, include_lmp=include_lmp)
    )


@router.get("/{assessment_id}/ai-analysis", response_model=AIAnalysisRead | None)
async def get_ai_analysis(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AIAnalysisRead | None:
    assessment, _result = await _get_accessible_assessment_and_result(
        db, assessment_id, current_user
    )
    audience, _include_lmp = _resolve_audience_and_lmp(assessment, current_user)
    analysis = await ai_analysis_service.get_report(db, str(assessment_id), audience)
    if analysis is None:
        return None
    return AIAnalysisRead(
        content=analysis.content, model=analysis.model, generated_at=analysis.generated_at
    )


@router.post("/{assessment_id}/ai-analysis", response_model=AIAnalysisRead)
async def generate_ai_analysis(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AIAnalysisRead:
    assessment, result = await _get_accessible_assessment_and_result(
        db, assessment_id, current_user
    )
    audience, include_lmp = _resolve_audience_and_lmp(assessment, current_user)
    payload = assessment_service.result_payload(assessment, result, include_lmp=include_lmp)
    lmp = (
        {
            "leadership": payload.get("leadership"),
            "maturita": payload.get("maturita"),
            "potenziale_crescita": payload.get("potenziale_crescita"),
        }
        if audience == "manager"
        else None
    )
    try:
        analysis = await ai_analysis_service.generate_report(
            db,
            str(assessment_id),
            audience,
            payload["scores"],
            payload["profile_analysis"],
            lmp=lmp,
        )
    except OpenRouterError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)
        ) from exc
    return AIAnalysisRead(
        content=analysis.content, model=analysis.model, generated_at=analysis.generated_at
    )


@router.get("/{assessment_id}/ai-chat", response_model=list[ChatMessageRead])
async def get_ai_chat(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ChatMessageRead]:
    assessment, _result = await _get_accessible_assessment_and_result(
        db, assessment_id, current_user
    )
    audience, _include_lmp = _resolve_audience_and_lmp(assessment, current_user)
    history = await ai_analysis_service.get_chat_history(db, str(assessment_id), audience)
    return [
        ChatMessageRead(role=row.role, content=row.content, created_at=row.created_at)
        for row in history
    ]


@router.post("/{assessment_id}/ai-chat", response_model=ChatMessageRead)
async def post_ai_chat(
    assessment_id: UUID,
    body: ChatMessageCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ChatMessageRead:
    assessment, result = await _get_accessible_assessment_and_result(
        db, assessment_id, current_user
    )
    audience, include_lmp = _resolve_audience_and_lmp(assessment, current_user)
    payload = assessment_service.result_payload(assessment, result, include_lmp=include_lmp)
    lmp = (
        {
            "leadership": payload.get("leadership"),
            "maturita": payload.get("maturita"),
            "potenziale_crescita": payload.get("potenziale_crescita"),
        }
        if audience == "manager"
        else None
    )
    try:
        reply = await ai_analysis_service.add_chat_message(
            db,
            str(assessment_id),
            audience,
            payload["scores"],
            payload["profile_analysis"],
            body.message,
            lmp=lmp,
        )
    except OpenRouterError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)
        ) from exc
    return ChatMessageRead(role=reply.role, content=reply.content, created_at=reply.created_at)
