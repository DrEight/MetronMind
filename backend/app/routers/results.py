from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user, require_role
from app.models.assessment import Assessment
from app.models.result import Result
from app.models.user import User
from app.schemas.result import ResultRead

router = APIRouter(prefix="/results", tags=["results"])

_manager_dep = require_role("admin", "manager")


@router.get("/{assessment_id}", response_model=ResultRead)
async def get_result(
    assessment_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    _role: User = Depends(_manager_dep),
) -> ResultRead:
    # Fetch assessment and verify ownership
    a_result = await db.execute(
        select(Assessment).where(Assessment.id == str(assessment_id))
    )
    assessment = a_result.scalar_one_or_none()
    if assessment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Assessment not found"
        )
    if current_user.role != "admin" and assessment.manager_id != str(current_user.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Access denied"
        )

    # Fetch result
    r_result = await db.execute(
        select(Result).where(Result.assessment_id == str(assessment_id))
    )
    result = r_result.scalar_one_or_none()
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Result not available yet — assessment has not been scored",
        )

    return ResultRead(
        assessment_id=UUID(result.assessment_id),
        score_sch=result.score_sch,
        score_sti=result.score_sti,
        score_mot=result.score_mot,
        score_cdf=result.score_cdf,
        score_eff=result.score_eff,
        score_efx=result.score_efx,
        score_qnr=result.score_qnr,
        score_qlr=result.score_qlr,
        score_svi=result.score_svi,
        score_par=result.score_par,
        total_questions_answered=result.total_questions_answered,
        scored_at=result.scored_at,
        lmp_leadership=assessment.lmp_leadership,
        lmp_maturita=assessment.lmp_maturita,
        lmp_potenziale_crescita=assessment.lmp_potenziale_crescita,
    )
