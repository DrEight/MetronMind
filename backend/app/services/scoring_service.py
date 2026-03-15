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


def _contribution(weight: int, direct: bool) -> int:
    return weight if direct else (2 - weight)


def compute_scores(
    answers: dict[str, str],
    question_map: dict,
) -> dict[str, int]:
    """Compute per-trait scores from a completed answer set.

    Args:
        answers:      Mapping of question_id (str) → answer choice ("A", "B", or "C").
        question_map: The full question_mapping.json dict (with "questions" key).

    Returns:
        A dict mapping each trait code to its integer score (0–200).
        Uses dynamic denominator so partial submissions produce proportional scores.
    """
    raw: dict[str, int] = {t: 0 for t in TRAITS}
    answered_count: dict[str, int] = {t: 0 for t in TRAITS}

    for question in question_map.get("questions", []):
        choice = answers.get(str(question["id"]))
        if choice is None:
            continue
        weight = ANSWER_WEIGHTS[choice]

        primary = question["primary"]
        raw[primary["characteristic"]] += _contribution(weight, primary["direct"])
        answered_count[primary["characteristic"]] += 1

        secondary = question.get("secondary")
        if secondary:
            raw[secondary["characteristic"]] += _contribution(weight, secondary["direct"])
            answered_count[secondary["characteristic"]] += 1

    return {
        t: round(raw[t] / (answered_count[t] * 2) * 200) if answered_count[t] > 0 else 0
        for t in TRAITS
    }
