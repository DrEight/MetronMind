import json
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

_question_map: dict = {}


def load_questions(data_dir: Path) -> None:
    """Load question_mapping.json from *data_dir* into module-level cache."""
    global _question_map
    mapping_file = data_dir / "question_mapping.json"
    with mapping_file.open(encoding="utf-8") as fh:
        _question_map = json.load(fh)
    logger.info(
        "Loaded %d questions from %s",
        len(_question_map.get("questions", [])),
        mapping_file,
    )


def get_question_map() -> dict:
    """Return the full question map dict."""
    return _question_map


def get_questions_list() -> list:
    """Return the list of question objects."""
    return _question_map.get("questions", [])
