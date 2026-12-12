"""Scoring service for the MetronMind psychometric assessment.

ANSWER_WEIGHTS maps raw answer choices to numeric weights:
  A (Sì/Sempre)       → 2
  B (Incerto/A volte) → 1
  C (No/Mai)          → 0

Each question contributes to one primary trait and optionally one secondary trait.
``compute_scores`` is the stable public interface for the ten scores.
``compute_profile_analysis`` derives the graph zones from those scores so that
the API, rather than the browser, is the source of truth for the result profile.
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

# Reverse-engineered normative boundaries from the supplied reference reports.
# The values are calibration parameters; the score, selected zone and SCH
# reference circle are recalculated for every completed questionnaire.
OUT_POINT_LIMIT = 80
STRENGTH_THRESHOLDS: dict[str, int] = {
    "SCH": 120,
    "STI": 120,
    "MOT": 120,
    "CDF": 120,
    "EFF": 170,
    "EFX": 170,
    "QNR": 100,
    "QLR": 100,
    "SVI": 100,
    "PAR": 100,
}

ZONE_LABELS: dict[str, str] = {
    "out_point": "Out Point",
    "stress_zone": "Stress Zone",
    "strength_point": "Strength Point",
}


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


def _zone_for_score(trait: str, score: int) -> str:
    if score < OUT_POINT_LIMIT:
        return "out_point"
    if score < STRENGTH_THRESHOLDS[trait]:
        return "stress_zone"
    return "strength_point"


def compute_profile_analysis(scores: dict[str, int]) -> dict:
    """Derive the dynamic graph/profile data from a set of trait scores.

    The supplied reports consistently show a common Out Point boundary at 80,
    then different normative Strength boundaries for the three trait groups.
    SCH is also returned as the respondent-specific reference threshold used to
    position the circular Schematicita marker.
    """
    normalized_scores = {
        trait: max(0, min(200, int(scores.get(trait, 0)))) for trait in TRAITS
    }
    schematicita = normalized_scores["SCH"]
    traits: dict[str, dict] = {}
    grouped: dict[str, list[str]] = {
        "out_points": [],
        "stress_zone": [],
        "strength_points": [],
    }

    for trait in TRAITS:
        score = normalized_scores[trait]
        zone = _zone_for_score(trait, score)
        group_key = {
            "out_point": "out_points",
            "stress_zone": "stress_zone",
            "strength_point": "strength_points",
        }[zone]
        # SCH is rendered as the reference circle, not as one of the nine
        # coloured trait wedges represented by these three lists.
        if trait != "SCH":
            grouped[group_key].append(trait)
        traits[trait] = {
            "score": score,
            "zone": zone,
            "zone_label": ZONE_LABELS[zone],
            "out_point_limit": OUT_POINT_LIMIT,
            "strength_threshold": STRENGTH_THRESHOLDS[trait],
            "schematicita_delta": score - schematicita,
        }

    return {
        "model": "reverse_engineered_v1",
        "schematicita_threshold": schematicita,
        "out_point_limit": OUT_POINT_LIMIT,
        "traits": traits,
        **grouped,
    }
