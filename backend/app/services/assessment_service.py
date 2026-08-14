import asyncio
from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.answer import Answer
from app.models.assessment import Assessment
from app.models.result import Result
from app.services import blob_service, question_service, scoring_service

TOTAL_QUESTIONS = 256


async def load_answers(db: AsyncSession, assessment_id: str) -> dict[str, str]:
    result = await db.execute(
        select(Answer).where(Answer.assessment_id == assessment_id)
    )
    return {str(row.question_id): row.answer for row in result.scalars().all()}


async def save_answers(
    db: AsyncSession, assessment: Assessment, answers: dict[str, str]
) -> None:
    if assessment.status == "scored":
        raise HTTPException(status.HTTP_409_CONFLICT, "Assessment already completed")

    for question_id, choice in answers.items():
        await db.execute(
            text(
                """
                MERGE answers AS target
                USING (SELECT :assessment_id AS assessment_id,
                              :question_id AS question_id) AS source
                ON target.assessment_id = source.assessment_id
                   AND target.question_id = source.question_id
                WHEN MATCHED THEN UPDATE SET answer = :answer,
                    answered_at = SYSUTCDATETIME()
                WHEN NOT MATCHED THEN INSERT
                    (id, assessment_id, question_id, answer, answered_at)
                    VALUES (NEWID(), :assessment_id, :question_id, :answer,
                            SYSUTCDATETIME());
                """
            ),
            {
                "assessment_id": assessment.id,
                "question_id": int(question_id),
                "answer": choice,
            },
        )
    assessment.status = "in_progress"
    assessment.updated_at = datetime.utcnow()
    db.add(assessment)


def result_payload(assessment: Assessment, result: Result, include_lmp: bool) -> dict:
    scores = {
        code: getattr(result, f"score_{code.lower()}")
        for code in scoring_service.TRAITS
    }
    payload = {
        "assessment_id": assessment.id,
        "assessment_type": assessment.assessment_type,
        "nominativo": assessment.candidate_name,
        "data": result.scored_at.strftime("%d/%m/%Y"),
        "scores": scores,
        "profile_analysis": scoring_service.compute_profile_analysis(scores),
        "total_questions_answered": result.total_questions_answered,
        "scored_at": result.scored_at,
    }
    if include_lmp and assessment.assessment_type == "invited":
        payload.update(
            leadership=assessment.lmp_leadership,
            maturita=assessment.lmp_maturita,
            potenziale_crescita=assessment.lmp_potenziale_crescita,
        )
    return payload


async def submit(db: AsyncSession, assessment: Assessment) -> dict:
    if assessment.status == "scored":
        raise HTTPException(status.HTTP_409_CONFLICT, "Assessment already completed")
    answers = await load_answers(db, assessment.id)
    expected = {str(i) for i in range(1, TOTAL_QUESTIONS + 1)}
    if set(answers) != expected:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            f"All {TOTAL_QUESTIONS} questions are mandatory",
        )

    blob_id = await asyncio.to_thread(
        blob_service.upload_answers_to_blob,
        answers,
        settings.AZURE_BLOB_STORAGE_CONNECTION_STRING,
    )
    assessment.answers_blob_id = blob_id
    scores = scoring_service.compute_scores(answers, question_service.get_question_map())
    old = await db.execute(select(Result).where(Result.assessment_id == assessment.id))
    existing = old.scalar_one_or_none()
    if existing:
        await db.delete(existing)
        await db.flush()
    result = Result(
        assessment_id=assessment.id,
        **{f"score_{code.lower()}": scores[code] for code in scoring_service.TRAITS},
        total_questions_answered=TOTAL_QUESTIONS,
    )
    db.add(result)
    await db.flush()
    assessment.status = "scored"
    assessment.updated_at = datetime.utcnow()
    db.add(assessment)
    payload = result_payload(assessment, result, include_lmp=True)
    blob_payload = {**payload, "scored_at": result.scored_at.isoformat()}
    await blob_service.upload_result(assessment.id, blob_payload)
    return payload
