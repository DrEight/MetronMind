import json
import unittest
from pathlib import Path

from app.services.scoring_service import compute_profile_analysis, compute_scores


REPOSITORY_ROOT = Path(__file__).resolve().parents[2]


class ScoringServiceTests(unittest.TestCase):
    def test_scores_are_derived_from_all_questionnaire_answers(self) -> None:
        answers = json.loads(
            (REPOSITORY_ROOT / "examples" / "questionario_otto.json").read_text()
        )
        question_map = json.loads(
            (REPOSITORY_ROOT / "question_mapping.json").read_text()
        )

        scores = compute_scores(answers, question_map)

        self.assertEqual(
            scores,
            {
                "SCH": 152,
                "STI": 178,
                "MOT": 147,
                "CDF": 127,
                "EFF": 113,
                "EFX": 139,
                "QNR": 130,
                "QLR": 100,
                "SVI": 129,
                "PAR": 92,
            },
        )

    def test_profile_analysis_is_derived_from_scores(self) -> None:
        scores = {
            "SCH": 117,
            "STI": 145,
            "MOT": 135,
            "CDF": 87,
            "EFF": 186,
            "EFX": 140,
            "QNR": 114,
            "QLR": 79,
            "SVI": 116,
            "PAR": 100,
        }

        analysis = compute_profile_analysis(scores)

        self.assertEqual(analysis["schematicita_threshold"], 117)
        self.assertEqual(analysis["out_points"], ["QLR"])
        self.assertEqual(analysis["stress_zone"], ["CDF", "EFX"])
        self.assertEqual(
            analysis["strength_points"],
            ["STI", "MOT", "EFF", "QNR", "SVI", "PAR"],
        )
        self.assertEqual(analysis["traits"]["EFF"]["strength_threshold"], 170)
        self.assertEqual(analysis["traits"]["QLR"]["schematicita_delta"], -38)

    def test_zone_boundaries_match_reference_reports(self) -> None:
        scores = {trait: 100 for trait in (
            "SCH", "STI", "MOT", "CDF", "EFF", "EFX", "QNR", "QLR", "SVI", "PAR"
        )}
        scores.update(SCH=119, STI=119, MOT=120, CDF=79, EFF=169, EFX=170)

        analysis = compute_profile_analysis(scores)

        self.assertEqual(analysis["traits"]["CDF"]["zone"], "out_point")
        self.assertEqual(analysis["traits"]["STI"]["zone"], "stress_zone")
        self.assertEqual(analysis["traits"]["EFF"]["zone"], "stress_zone")
        self.assertEqual(analysis["traits"]["MOT"]["zone"], "strength_point")
        self.assertEqual(analysis["traits"]["EFX"]["zone"], "strength_point")
        self.assertEqual(analysis["traits"]["QNR"]["zone"], "strength_point")


if __name__ == "__main__":
    unittest.main()
