from datetime import date, datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.dependencies import get_candidate_session
from app.models.answer import Answer
from app.models.assessment import Assessment
from app.models.candidate_session import CandidateSession
from app.models.result import Result
from app.schemas.answer import AnswerBatch, SubmitResponse
from app.schemas.candidate import CandidateSessionRead
from app.services import blob_service, question_service, scoring_service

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

    # Load answered question IDs
    ans_result = await db.execute(
        select(Answer.question_id).where(Answer.assessment_id == session.assessment_id)
    )
    answered_ids = [row[0] for row in ans_result.fetchall()]

    return CandidateSessionRead(
        assessment_id=UUID(assessment.id),
        candidate_name=assessment.candidate_name,
        candidate_email=assessment.candidate_email,
        title=assessment.title,
        status=assessment.status,
        answered_question_ids=answered_ids,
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
    """Upsert a batch of answers. Uses MERGE for MSSQL to handle insert-or-update."""
    assessment_id = session.assessment_id

    for q_id_str, choice in body.answers.items():
        q_id = int(q_id_str)
        # Attempt MERGE (upsert) using raw SQL for MSSQL compatibility
        merge_sql = text(
            """
            MERGE answers AS target
            USING (SELECT :assessment_id AS assessment_id,
                          :question_id  AS question_id) AS source
            ON target.assessment_id = source.assessment_id
               AND target.question_id = source.question_id
            WHEN MATCHED THEN
                UPDATE SET answer = :answer, answered_at = SYSUTCDATETIME()
            WHEN NOT MATCHED THEN
                INSERT (id, assessment_id, question_id, answer, answered_at)
                VALUES (NEWID(), :assessment_id, :question_id, :answer, SYSUTCDATETIME());
            """
        )
        await db.execute(
            merge_sql,
            {
                "assessment_id": assessment_id,
                "question_id": q_id,
                "answer": choice,
            },
        )

    # Update assessment status to 'in_progress' if still 'invited'
    a_result = await db.execute(
        select(Assessment).where(Assessment.id == assessment_id)
    )
    assessment = a_result.scalar_one()
    if assessment.status == "invited":
        assessment.status = "in_progress"
        assessment.updated_at = datetime.utcnow()
        db.add(assessment)

    return {"message": f"Upserted {len(body.answers)} answers"}


@router.post("/submit", response_model=SubmitResponse)
async def submit_assessment(
    db: AsyncSession = Depends(get_db),
    session: CandidateSession = Depends(get_candidate_session),
) -> SubmitResponse:
    assessment_id = session.assessment_id

    a_result = await db.execute(
        select(Assessment).where(Assessment.id == assessment_id)
    )
    assessment = a_result.scalar_one()

    if assessment.status == "scored":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Assessment has already been scored",
        )

    # Fetch all answers
    ans_result = await db.execute(
        select(Answer).where(Answer.assessment_id == assessment_id)
    )
    answers_orm = ans_result.scalars().all()
    answers_dict = {str(a.question_id): a.answer for a in answers_orm}

    # Upload raw answers to blob storage
    import asyncio as _asyncio  # noqa: PLC0415
    blob_id = await _asyncio.to_thread(
        blob_service.upload_answers_to_blob,
        answers_dict,
        settings.AZURE_BLOB_STORAGE_CONNECTION_STRING,
    )
    assessment.answers_blob_id = blob_id

    # Run scoring
    question_map = question_service.get_question_map()
    scores = scoring_service.compute_scores(answers_dict, question_map)

    # Persist result (upsert pattern: delete-then-insert for MSSQL simplicity)
    existing_result = await db.execute(
        select(Result).where(Result.assessment_id == assessment_id)
    )
    existing = existing_result.scalar_one_or_none()
    if existing:
        await db.delete(existing)
        await db.flush()

    result_row = Result(
        assessment_id=assessment_id,
        score_sch=scores["SCH"],
        score_sti=scores["STI"],
        score_mot=scores["MOT"],
        score_cdf=scores["CDF"],
        score_eff=scores["EFF"],
        score_efx=scores["EFX"],
        score_qnr=scores["QNR"],
        score_qlr=scores["QLR"],
        score_svi=scores["SVI"],
        score_par=scores["PAR"],
        total_questions_answered=len(answers_orm),
    )
    db.add(result_row)

    # Build result payload and upload to blob storage
    result_payload = {
        "nominativo": assessment.candidate_name,
        "data": date.today().strftime("%d/%m/%Y"),
        "scores": {t: scores[t] for t in ["SCH", "STI", "MOT", "CDF", "EFF", "EFX", "QNR", "QLR", "SVI", "PAR"]},
        "leadership": assessment.lmp_leadership,
        "maturita": assessment.lmp_maturita,
        "potenziale_crescita": assessment.lmp_potenziale_crescita,
    }
    await blob_service.upload_result(assessment_id, result_payload)

    # Update assessment status
    assessment.status = "scored"
    assessment.updated_at = datetime.utcnow()
    db.add(assessment)

    return SubmitResponse(
        assessment_id=UUID(assessment_id),
        status="scored",
        message="Assessment submitted and scored successfully",
        result=result_payload,
    )
