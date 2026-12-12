from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_candidate_session
from app.models.assessment import Assessment
from app.models.candidate_session import CandidateSession
from app.models.result import Result
from app.schemas.answer import AnswerBatch, SubmitResponse
from app.schemas.candidate import CandidateSessionRead
from app.schemas.result import ResultRead
from app.services import assessment_service, question_service

router = APIRouter(prefix="/candidate", tags=["candidate"])


@router.get("/session", response_model=CandidateSessionRead)
async def get_session(
    request: Request,
    db: AsyncSession = Depends(get_db),
    session: CandidateSession = Depends(get_candidate_session),
) -> CandidateSessionRead:
    # Update IP address
    session.ip_address = request.client.host if request.client else None
    db.add(session)

    # Load assessment
    a_result = await db.execute(
        select(Assessment).where(Assessment.id == session.assessment_id)
    )
    assessment = a_result.scalar_one()

    answers = await assessment_service.load_answers(db, session.assessment_id)
    answered_ids = [int(question_id) for question_id in answers]

    return CandidateSessionRead(
        assessment_id=UUID(assessment.id),
        candidate_name=assessment.candidate_name,
        candidate_email=assessment.candidate_email,
        title=assessment.title,
        status=assessment.status,
        answered_question_ids=answered_ids,
        answers=answers,
    )


@router.get("/questions")
async def get_questions(
    _session: CandidateSession = Depends(get_candidate_session),
) -> dict:
    """Return the full question map (characteristics + questions list)."""
    return question_service.get_question_map()


@router.put("/answers", status_code=status.HTTP_200_OK)
async def upsert_answers(
    body: AnswerBatch,
    db: AsyncSession = Depends(get_db),
    session: CandidateSession = Depends(get_candidate_session),
) -> dict:
    """Upsert a batch of answers. Uses INSERT ... ON CONFLICT (Postgres) to handle insert-or-update."""
    a_result = await db.execute(
        select(Assessment).where(Assessment.id == session.assessment_id)
    )
    assessment = a_result.scalar_one()
    await assessment_service.save_answers(db, assessment, body.answers)

    return {"message": f"Upserted {len(body.answers)} answers"}


@router.post("/submit", response_model=SubmitResponse)
async def submit_assessment(
    db: AsyncSession = Depends(get_db),
    session: CandidateSession = Depends(get_candidate_session),
) -> SubmitResponse:
    a_result = await db.execute(
        select(Assessment).where(Assessment.id == session.assessment_id)
    )
    assessment = a_result.scalar_one()
    result_payload = await assessment_service.submit(db, assessment)

    return SubmitResponse(
        assessment_id=UUID(session.assessment_id),
        status="scored",
        message="Assessment submitted and scored successfully",
        result=result_payload,
    )


@router.get("/result", response_model=ResultRead)
async def get_candidate_result(
    db: AsyncSession = Depends(get_db),
    session: CandidateSession = Depends(get_candidate_session),
) -> ResultRead:
    assessment_row = await db.execute(
        select(Assessment).where(Assessment.id == session.assessment_id)
    )
    assessment = assessment_row.scalar_one()
    result_row = await db.execute(
        select(Result).where(Result.assessment_id == session.assessment_id)
    )
    result = result_row.scalar_one_or_none()
    if result is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Result not available")
    return ResultRead.model_validate(
        assessment_service.result_payload(assessment, result, include_lmp=False)
    )
