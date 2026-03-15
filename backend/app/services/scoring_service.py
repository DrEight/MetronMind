"""Scoring service for the MetronMind psychometric assessment.

ANSWER_WEIGHTS maps raw answer choices to numeric weights:
  A (Sì/Sempre)       → 2
  B (Incerto/A volte) → 1
  C (No/Mai)          → 0

Each question contributes to one primary trait and optionally one secondary trait.
The compute_scores function is the stable public interface; the implementation
is currently a stub returning zeros and will be filled in once the scoring
formula is finalised.
"""

ANSWER_WEIGHTS: dict[str, int] = {"A": 2, "B": 1, "C": 0}

TRAITS: list[str] = [
    "SCH",  # Schematicità
    "STI",  # Stile di vita
    "MOT",  # Motivazione
    "CDF",  # Capacità di fronteggiare
    "EFF",  # Efficienza
    "EFX",  # Efficacia
    "QNR",  # Quantità responsabilità
    "QLR",  # Qualità responsabilità
    "SVI",  # Spazio vitale
    "PAR",  # Partecipazione
]


def compute_scores(
    answers: dict[str, str],
    question_map: dict,
) -> dict[str, int]:
    """Compute per-trait scores from a completed answer set.

    Args:
        answers:      Mapping of question_id (str) → answer choice ("A", "B", or "C").
        question_map: The full question_mapping.json dict (with "questions" key).

    Returns:
        A dict mapping each trait code to its integer score.

    Note:
        STUB — returns zeros for all traits. The scoring formula will be
        implemented once the psychometric algorithm is confirmed.
    """
    return {trait: 0 for trait in TRAITS}
