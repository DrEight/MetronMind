import unittest
import uuid
from unittest.mock import AsyncMock, patch

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker

from app.database import Base
from app.services import ai_analysis_service, scoring_service


class AIAnalysisServiceTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.engine = create_async_engine("sqlite+aiosqlite:///:memory:")
        async with self.engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        session_factory = async_sessionmaker(
            bind=self.engine, expire_on_commit=False, autoflush=False
        )
        self.db = session_factory()
        self.assessment_id = str(uuid.uuid4())

    async def asyncTearDown(self) -> None:
        await self.db.close()
        await self.engine.dispose()

    @patch(
        "app.services.ai_analysis_service.openrouter_service.chat_completion",
        new_callable=AsyncMock,
    )
    async def test_generate_report_upserts_instead_of_duplicating(self, mock_chat) -> None:
        mock_chat.side_effect = ["Report v1", "Report v2"]

        first = await ai_analysis_service.generate_report(
            self.db, self.assessment_id, "manager", {"SCH": 100}, {"traits": {}}
        )
        second = await ai_analysis_service.generate_report(
            self.db, self.assessment_id, "manager", {"SCH": 100}, {"traits": {}}
        )

        self.assertEqual(first.id, second.id)
        self.assertEqual(second.content, "Report v2")

        stored = await ai_analysis_service.get_report(self.db, self.assessment_id, "manager")
        self.assertEqual(stored.content, "Report v2")

    @patch(
        "app.services.ai_analysis_service.openrouter_service.chat_completion",
        new_callable=AsyncMock,
    )
    async def test_manager_and_candidate_reports_are_isolated(self, mock_chat) -> None:
        mock_chat.side_effect = ["Report per il manager", "Report per la risorsa"]

        await ai_analysis_service.generate_report(
            self.db, self.assessment_id, "manager", {"SCH": 100}, {"traits": {}}
        )
        await ai_analysis_service.generate_report(
            self.db, self.assessment_id, "candidate", {"SCH": 100}, {"traits": {}}
        )

        manager_report = await ai_analysis_service.get_report(
            self.db, self.assessment_id, "manager"
        )
        candidate_report = await ai_analysis_service.get_report(
            self.db, self.assessment_id, "candidate"
        )

        self.assertEqual(manager_report.content, "Report per il manager")
        self.assertEqual(candidate_report.content, "Report per la risorsa")

    @patch(
        "app.services.ai_analysis_service.openrouter_service.chat_completion",
        new_callable=AsyncMock,
    )
    async def test_chat_persists_both_turns_and_grounds_reply_in_profile(
        self, mock_chat
    ) -> None:
        mock_chat.return_value = "Risposta dell'assistente"

        reply = await ai_analysis_service.add_chat_message(
            self.db,
            self.assessment_id,
            "candidate",
            {"SCH": 40},
            {"traits": {"SCH": {"zone": "out_point"}}},
            "Perché il mio punteggio di schematicità è basso?",
        )

        self.assertEqual(reply.role, "assistant")
        self.assertEqual(reply.content, "Risposta dell'assistente")

        history = await ai_analysis_service.get_chat_history(
            self.db, self.assessment_id, "candidate"
        )
        self.assertEqual([row.role for row in history], ["user", "assistant"])

        sent_messages = mock_chat.call_args.args[0]
        roles = [m["role"] for m in sent_messages]
        # Only ever system/user/assistant reach the model — the caller never
        # gets to inject a message list, so a forged "system" role is impossible.
        self.assertTrue(all(role in ("system", "user", "assistant") for role in roles))
        self.assertEqual(roles[0], "system")
        self.assertIn("SCH", sent_messages[1]["content"])
        self.assertNotIn("manager_indicators", sent_messages[1]["content"])
        self.assertNotIn("manager_interpretive_flags", sent_messages[1]["content"])
        self.assertEqual(
            sent_messages[-1]["content"], "Perché il mio punteggio di schematicità è basso?"
        )

    @patch(
        "app.services.ai_analysis_service.openrouter_service.chat_completion",
        new_callable=AsyncMock,
    )
    async def test_chat_history_sent_to_model_is_capped(self, mock_chat) -> None:
        mock_chat.return_value = "ok"

        for i in range(ai_analysis_service._MAX_HISTORY_MESSAGES + 5):
            await ai_analysis_service.add_chat_message(
                self.db, self.assessment_id, "manager", {}, {}, f"messaggio {i}"
            )

        full_history = await ai_analysis_service.get_chat_history(
            self.db, self.assessment_id, "manager"
        )
        self.assertEqual(
            len(full_history), 2 * (ai_analysis_service._MAX_HISTORY_MESSAGES + 5)
        )

        last_call_messages = mock_chat.call_args.args[0]
        history_messages_sent = last_call_messages[3:]
        self.assertLessEqual(
            len(history_messages_sent), ai_analysis_service._MAX_HISTORY_MESSAGES
        )


class PromptFileTests(unittest.TestCase):
    def test_manager_and_candidate_prompts_load_and_differ(self) -> None:
        manager_prompt = ai_analysis_service._load_system_prompt("manager")
        candidate_prompt = ai_analysis_service._load_system_prompt("candidate")

        self.assertIn("italiano", manager_prompt.lower())
        self.assertIn("italiano", candidate_prompt.lower())
        self.assertIn("Manuale condiviso di interpretazione", manager_prompt)
        self.assertIn("Manuale condiviso di interpretazione", candidate_prompt)
        self.assertIn("STI — Stile di vita", manager_prompt)
        self.assertIn("progettualità", candidate_prompt)
        self.assertIn("### Indicatore di agency", manager_prompt)
        self.assertIn("strumenti riservati al report manager", candidate_prompt)
        self.assertIn('3. "Cosa monitorare"', manager_prompt)
        self.assertIn("Questa sezione è obbligatoria", manager_prompt)
        self.assertNotEqual(manager_prompt, candidate_prompt)

    def test_profile_context_includes_lmp_only_when_provided(self) -> None:
        without_lmp = ai_analysis_service._profile_context(
            {"SCH": 100}, {"traits": {}}
        )
        with_empty_lmp = ai_analysis_service._profile_context(
            {"SCH": 100},
            {"traits": {}},
            {"leadership": None, "maturita": None, "potenziale_crescita": None},
        )
        with_lmp = ai_analysis_service._profile_context(
            {"SCH": 100},
            {"traits": {}},
            {"leadership": 30, "maturita": 31, "potenziale_crescita": 39},
        )

        self.assertNotIn("leadership_maturita_potenziale", without_lmp)
        self.assertNotIn("leadership_maturita_potenziale", with_empty_lmp)
        self.assertIn("leadership_maturita_potenziale", with_lmp)
        self.assertIn('"potenziale_crescita": 39', with_lmp)

    def test_manager_flag_detects_strongly_self_enhancing_profile(self) -> None:
        scores = {
            "SCH": 110,
            "STI": 130,
            "MOT": 145,
            "CDF": 169,
            "EFF": 144,
            "EFX": 172,
            "QNR": 172,
            "QLR": 124,
            "SVI": 117,
            "PAR": 95,
        }
        profile_analysis = scoring_service.compute_profile_analysis(scores)

        flags = ai_analysis_service._manager_interpretive_flags(
            scores, profile_analysis
        )

        self.assertEqual(len(flags), 1)
        self.assertEqual(flags[0]["code"], "strongly_self_enhancing_profile")
        self.assertIn("Non è prova", flags[0]["safety_boundary"])
        agency = ai_analysis_service._manager_agency_indicator(
            scores, profile_analysis, flags
        )
        self.assertEqual(agency["level"], "very_high_to_verify")
        self.assertEqual(
            agency["label"], "Agency dichiarata molto alta, da verificare"
        )
        self.assertIsNone(
            ai_analysis_service._interpretive_flags_for_audience(
                "candidate", scores, profile_analysis
            )
        )
        self.assertIsNone(
            ai_analysis_service._manager_indicators_for_audience(
                "candidate", scores, profile_analysis, flags
            )
        )

    def test_manager_flag_requires_no_out_points_and_five_strengths(self) -> None:
        scores = {
            "SCH": 100,
            **{trait: 130 for trait in ai_analysis_service._ACTIVATION_TRAITS},
        }
        profile_analysis = {
            "out_points": ["PAR"],
            "traits": {
                trait: {"zone": "strength_point"}
                for trait in ai_analysis_service._ACTIVATION_TRAITS
            },
        }

        self.assertEqual(
            ai_analysis_service._manager_interpretive_flags(
                scores, profile_analysis
            ),
            [],
        )

    def test_manager_agency_distinguishes_solid_and_declared_profiles(self) -> None:
        solid_scores = {
            "SCH": 120,
            "STI": 140,
            "MOT": 140,
            "CDF": 140,
            "EFF": 150,
            "EFX": 180,
            "QNR": 130,
            "QLR": 90,
            "SVI": 90,
            "PAR": 90,
        }
        declared_scores = {
            **solid_scores,
            "EFX": 130,
        }

        solid = ai_analysis_service._manager_agency_indicator(
            solid_scores,
            scoring_service.compute_profile_analysis(solid_scores),
            [],
        )
        declared = ai_analysis_service._manager_agency_indicator(
            declared_scores,
            scoring_service.compute_profile_analysis(declared_scores),
            [],
        )

        self.assertEqual(solid["level"], "solid")
        self.assertEqual(declared["level"], "declared_not_confirmed")
        self.assertEqual(solid["dimensions"]["perceived"]["level"], "strong")


if __name__ == "__main__":
    unittest.main()
