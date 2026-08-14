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
from app.services import assessment_service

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

    return ResultRead.model_validate(
        assessment_service.result_payload(assessment, result, include_lmp=True)
    )
