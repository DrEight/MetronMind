import json
from datetime import datetime
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.ai_analysis import AIAnalysis, AIChatMessage
from app.services import openrouter_service
from app.config import settings

_PROMPTS_DIR = Path(__file__).resolve().parent.parent / "prompts"
_PROMPT_FILES = {
    "manager": "manager_system_prompt.txt",
    "candidate": "candidate_system_prompt.txt",
}

_MAX_HISTORY_MESSAGES = 20


def _load_system_prompt(audience: str) -> str:
    path = _PROMPTS_DIR / _PROMPT_FILES[audience]
    return path.read_text(encoding="utf-8")


def _profile_context(scores: dict, profile_analysis: dict) -> str:
    return json.dumps(
        {"scores": scores, "profile_analysis": profile_analysis}, ensure_ascii=False
    )


async def generate_report(
    db: AsyncSession,
    assessment_id: str,
    audience: str,
    scores: dict,
    profile_analysis: dict,
) -> AIAnalysis:
    """Generate (or regenerate) the persisted AI report for an audience."""
    system_prompt = _load_system_prompt(audience)
    messages = [
        {"role": "system", "content": system_prompt},
        {
            "role": "user",
            "content": (
                "Ecco il profilo psicoattitudinale da analizzare "
                f"(punteggi 0-200 e analisi delle zone):\n{_profile_context(scores, profile_analysis)}\n\n"
                "Genera il report iniziale seguendo esattamente la struttura indicata."
            ),
        },
    ]
    content = await openrouter_service.chat_completion(messages)

    existing = await db.execute(
        select(AIAnalysis).where(
            AIAnalysis.assessment_id == assessment_id, AIAnalysis.audience == audience
        )
    )
    analysis = existing.scalar_one_or_none()
    if analysis is None:
        analysis = AIAnalysis(assessment_id=assessment_id, audience=audience)
        db.add(analysis)

    analysis.content = content
    analysis.model = settings.OPENROUTER_MODEL
    analysis.generated_at = datetime.utcnow()

    await db.commit()
    await db.refresh(analysis)
    return analysis


async def get_report(
    db: AsyncSession, assessment_id: str, audience: str
) -> AIAnalysis | None:
    result = await db.execute(
        select(AIAnalysis).where(
            AIAnalysis.assessment_id == assessment_id, AIAnalysis.audience == audience
        )
    )
    return result.scalar_one_or_none()


async def get_chat_history(
    db: AsyncSession, assessment_id: str, audience: str
) -> list[AIChatMessage]:
    result = await db.execute(
        select(AIChatMessage)
        .where(
            AIChatMessage.assessment_id == assessment_id,
            AIChatMessage.audience == audience,
        )
        .order_by(AIChatMessage.created_at)
    )
    return list(result.scalars().all())


async def add_chat_message(
    db: AsyncSession,
    assessment_id: str,
    audience: str,
    scores: dict,
    profile_analysis: dict,
    user_message: str,
) -> AIChatMessage:
    """Persist a user message, call the model with the profile context and the
    recent history, persist and return the assistant's reply.

    History is entirely server-owned: the caller supplies only the new user
    message text, never a message list, so a client can't inject a fabricated
    "system" turn or forge the profile data driving the conversation.
    """
    user_row = AIChatMessage(
        assessment_id=assessment_id, audience=audience, role="user", content=user_message
    )
    db.add(user_row)
    await db.commit()

    history = await get_chat_history(db, assessment_id, audience)
    recent = history[-_MAX_HISTORY_MESSAGES:]

    system_prompt = _load_system_prompt(audience)
    messages = [
        {"role": "system", "content": system_prompt},
        {
            "role": "user",
            "content": f"Contesto profilo (dati usati per l'analisi):\n{_profile_context(scores, profile_analysis)}",
        },
        {
            "role": "assistant",
            "content": "Ho letto il profilo, sono pronto a rispondere alle domande su questa persona.",
        },
        *[{"role": row.role, "content": row.content} for row in recent],
    ]
    reply_content = await openrouter_service.chat_completion(messages)

    assistant_row = AIChatMessage(
        assessment_id=assessment_id,
        audience=audience,
        role="assistant",
        content=reply_content,
    )
    db.add(assistant_row)
    await db.commit()
    await db.refresh(assistant_row)
    return assistant_row
