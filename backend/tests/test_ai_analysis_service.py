import unittest
import uuid
from unittest.mock import AsyncMock, patch

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker

from app.database import Base
from app.services import ai_analysis_service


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
        self.assertNotEqual(manager_prompt, candidate_prompt)


if __name__ == "__main__":
    unittest.main()
