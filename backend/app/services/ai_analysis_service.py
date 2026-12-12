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
_SHARED_MANUAL_FILE = "profile_interpretation_manual.md"

_MAX_HISTORY_MESSAGES = 20

_ACTIVATION_TRAITS = ("STI", "MOT", "CDF", "EFF", "EFX", "QNR")

_AGENCY_DIMENSIONS = {
    "perceived": ("QNR", "MOT"),
    "realization": ("EFX", "EFF", "STI"),
    "sustainability": ("CDF", "SCH"),
}


def _load_system_prompt(audience: str) -> str:
    path = _PROMPTS_DIR / _PROMPT_FILES[audience]
    audience_prompt = path.read_text(encoding="utf-8").strip()
    shared_manual = (_PROMPTS_DIR / _SHARED_MANUAL_FILE).read_text(
        encoding="utf-8"
    ).strip()
    return f"{audience_prompt}\n\n---\n\n{shared_manual}"


def _profile_context(
    scores: dict,
    profile_analysis: dict,
    lmp: dict | None = None,
    manager_interpretive_flags: list[dict] | None = None,
    manager_indicators: dict | None = None,
) -> str:
    context = {"scores": scores, "profile_analysis": profile_analysis}
    if lmp is not None and any(value is not None for value in lmp.values()):
        context["leadership_maturita_potenziale"] = lmp
    if manager_interpretive_flags:
        context["manager_interpretive_flags"] = manager_interpretive_flags
    if manager_indicators:
        context["manager_indicators"] = manager_indicators
    return json.dumps(context, ensure_ascii=False)


def _manager_interpretive_flags(scores: dict, profile_analysis: dict) -> list[dict]:
    """Return cautious, manager-only heuristics that merit human verification.

    These flags are not psychometric diagnoses. They make a recurring pattern
    from the author's interpretive material explicit so the language model
    cannot silently overlook it or turn it into a substance-use allegation.
    """
    schematicita = int(scores.get("SCH", 0))
    traits = profile_analysis.get("traits", {})
    activation_above_schematicita = all(
        int(scores.get(trait, 0)) > schematicita for trait in _ACTIVATION_TRAITS
    )
    activation_strengths = [
        trait
        for trait in _ACTIVATION_TRAITS
        if traits.get(trait, {}).get("zone") == "strength_point"
    ]
    out_points = profile_analysis.get("out_points", [])

    if (
        activation_above_schematicita
        and len(activation_strengths) >= 5
        and not out_points
    ):
        return [
            {
                "code": "strongly_self_enhancing_profile",
                "level": "warning",
                "label": "Profilo fortemente auto-potenziante",
                "evidence": {
                    "schematicita": schematicita,
                    "activation_traits_above_schematicita": list(
                        _ACTIVATION_TRAITS
                    ),
                    "activation_strength_points": activation_strengths,
                    "out_point_count": 0,
                },
                "meaning": (
                    "Possibile autorappresentazione idealizzata o stato "
                    "temporaneo di forte attivazione; richiede verifica con "
                    "esempi comportamentali e osservazioni nel tempo."
                ),
                "safety_boundary": (
                    "Non è prova di inattendibilità, patologia, uso di farmaci "
                    "o sostanze. Non usarlo da solo per decisioni sulla persona."
                ),
            }
        ]
    return []


def _interpretive_flags_for_audience(
    audience: str, scores: dict, profile_analysis: dict
) -> list[dict] | None:
    if audience != "manager":
        return None
    return _manager_interpretive_flags(scores, profile_analysis)


def _agency_dimension(
    trait_codes: tuple[str, ...], scores: dict, traits: dict
) -> dict:
    zones = {
        trait: traits.get(trait, {}).get("zone", "out_point")
        for trait in trait_codes
    }
    strength_count = sum(zone == "strength_point" for zone in zones.values())
    out_count = sum(zone == "out_point" for zone in zones.values())

    if out_count:
        level = "fragile" if strength_count else "low"
    elif strength_count == len(trait_codes):
        level = "strong"
    elif strength_count >= (len(trait_codes) + 1) // 2:
        level = "present"
    else:
        level = "developing"

    return {
        "level": level,
        "traits": {
            trait: {"score": int(scores.get(trait, 0)), "zone": zones[trait]}
            for trait in trait_codes
        },
    }


def _manager_agency_indicator(
    scores: dict, profile_analysis: dict, interpretive_flags: list[dict]
) -> dict:
    """Derive a non-validated, manager-only agency signal from trait patterns."""
    traits = profile_analysis.get("traits", {})

    def zone(trait: str) -> str:
        return traits.get(trait, {}).get("zone", "out_point")

    has_self_enhancing_flag = any(
        flag.get("code") == "strongly_self_enhancing_profile"
        for flag in interpretive_flags
    )
    qnr_strength = zone("QNR") == "strength_point"
    efx_strength = zone("EFX") == "strength_point"
    eff_strength = zone("EFF") == "strength_point"
    direction_and_drive = zone("MOT") != "out_point" and zone("STI") != "out_point"
    pressure_fragility = zone("CDF") == "out_point"

    if has_self_enhancing_flag:
        level = "very_high_to_verify"
        label = "Agency dichiarata molto alta, da verificare"
        summary = (
            "Ownership, direzione, finalizzazione e tenuta risultano molto forti, "
            "ma la configurazione complessiva richiede conferma con comportamenti "
            "osservabili e andamento nel tempo."
        )
    elif qnr_strength and efx_strength and direction_and_drive and pressure_fragility:
        level = "fragile_under_pressure"
        label = "Agency presente ma fragile sotto pressione"
        summary = (
            "La persona dichiara ownership e capacità di finalizzare, ma la bassa "
            "tenuta sotto pressione può rendere l'iniziativa meno stabile."
        )
    elif qnr_strength and efx_strength and direction_and_drive:
        level = "solid"
        label = "Agency solida"
        summary = (
            "Il senso di responsabilità è sostenuto da direzione, motivazione e "
            "capacità di trasformare l'iniziativa in risultati."
        )
    elif qnr_strength and not efx_strength:
        level = "declared_not_confirmed"
        label = "Agency dichiarata, non pienamente confermata dall'esecuzione"
        summary = (
            "Il senso di controllo e responsabilità è più forte della capacità "
            "attualmente espressa di finalizzare i risultati."
        )
    elif not qnr_strength and efx_strength and eff_strength:
        level = "executor_without_ownership"
        label = "Capacità esecutiva forte, agency da consolidare"
        summary = (
            "La persona sa produrre e finalizzare, ma potrebbe esercitare più "
            "facilmente queste capacità entro una direzione definita da altri."
        )
    elif zone("QNR") != "out_point" and direction_and_drive and (
        zone("EFX") != "out_point" or zone("EFF") != "out_point"
    ):
        level = "emerging"
        label = "Agency emergente"
        summary = (
            "Sono presenti responsabilità, direzione e capacità operative, ma non "
            "sono ancora tutte consolidate come punti di forza."
        )
    else:
        level = "low_or_externally_directed"
        label = "Agency bassa o prevalentemente guidata dall'esterno"
        summary = (
            "Il profilo suggerisce un bisogno maggiore di direzione, conferme o "
            "struttura esterna per prendere iniziativa e incidere sugli esiti."
        )

    return {
        "code": "agency_signal_v1",
        "level": level,
        "label": label,
        "summary": summary,
        "dimensions": {
            name: _agency_dimension(codes, scores, traits)
            for name, codes in _AGENCY_DIMENSIONS.items()
        },
        "evidence_priority": ["QNR", "EFX", "MOT", "STI", "CDF", "EFF", "SCH"],
        "safety_boundary": (
            "Indicatore interpretativo non validato: descrive l'agency dichiarata "
            "nel test e deve essere verificato con esempi comportamentali. Non è "
            "una misura clinica né una valutazione automatica di performance."
        ),
    }


def _manager_indicators_for_audience(
    audience: str,
    scores: dict,
    profile_analysis: dict,
    interpretive_flags: list[dict] | None,
) -> dict | None:
    if audience != "manager":
        return None
    return {
        "agency": _manager_agency_indicator(
            scores, profile_analysis, interpretive_flags or []
        )
    }


async def generate_report(
    db: AsyncSession,
    assessment_id: str,
    audience: str,
    scores: dict,
    profile_analysis: dict,
    lmp: dict | None = None,
) -> AIAnalysis:
    """Generate (or regenerate) the persisted AI report for an audience."""
    system_prompt = _load_system_prompt(audience)
    interpretive_flags = _interpretive_flags_for_audience(
        audience, scores, profile_analysis
    )
    manager_indicators = _manager_indicators_for_audience(
        audience, scores, profile_analysis, interpretive_flags
    )
    messages = [
        {"role": "system", "content": system_prompt},
        {
            "role": "user",
            "content": (
                "Ecco il profilo psicoattitudinale da analizzare "
                f"(punteggi 0-200 e analisi delle zone):\n{_profile_context(scores, profile_analysis, lmp, interpretive_flags, manager_indicators)}\n\n"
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
    lmp: dict | None = None,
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
    interpretive_flags = _interpretive_flags_for_audience(
        audience, scores, profile_analysis
    )
    manager_indicators = _manager_indicators_for_audience(
        audience, scores, profile_analysis, interpretive_flags
    )
    messages = [
        {"role": "system", "content": system_prompt},
        {
            "role": "user",
            "content": f"Contesto profilo (dati usati per l'analisi):\n{_profile_context(scores, profile_analysis, lmp, interpretive_flags, manager_indicators)}",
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
