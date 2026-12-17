import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock

from fastapi import HTTPException
from pydantic import ValidationError

from app.dependencies import get_current_user
from app.routers.assessments import _can_access_assessment
from app.routers.results import _can_access, _resolve_audience_and_lmp
from app.schemas.auth import ChangePasswordRequest
from app.services.auth_service import (
    generate_temporary_password,
    hash_password,
    verify_password,
)


class AuthAndTeamTests(unittest.IsolatedAsyncioTestCase):
    def test_generate_temporary_password_strength(self) -> None:
        pwd = generate_temporary_password()
        self.assertGreaterEqual(len(pwd), 12)
        self.assertTrue(any(c.isupper() for c in pwd))
        self.assertTrue(any(c.islower() for c in pwd))
        self.assertTrue(any(c.isdigit() for c in pwd))
        self.assertTrue(any(c in "!@#$%&*?" for c in pwd))
        # Different on consecutive calls
        self.assertNotEqual(pwd, generate_temporary_password())

    def test_password_hash_and_verify(self) -> None:
        pwd = generate_temporary_password()
        hashed = hash_password(pwd)
        self.assertTrue(verify_password(pwd, hashed))
        self.assertFalse(verify_password("wrong-password", hashed))

    def test_change_password_request_validation(self) -> None:
        req = ChangePasswordRequest(
            current_password="OldPassword1!", new_password="NewPassword2@"
        )
        self.assertEqual(req.new_password, "NewPassword2@")

        with self.assertRaises(ValidationError):
            ChangePasswordRequest(current_password="SamePassword1!", new_password="SamePassword1!")

        with self.assertRaises(ValidationError):
            ChangePasswordRequest(current_password="OldPassword1!", new_password="short")

    async def test_get_current_user_blocks_when_must_change_password(self) -> None:
        forced_user = SimpleNamespace(id="u1", role="user", is_active=True, must_change_password=True)
        with self.assertRaises(HTTPException) as ctx:
            await get_current_user(user=forced_user)
        self.assertEqual(ctx.exception.status_code, 403)
        self.assertEqual(ctx.exception.detail, "PASSWORD_CHANGE_REQUIRED")

        normal_user = SimpleNamespace(id="u2", role="user", is_active=True, must_change_password=False)
        resolved = await get_current_user(user=normal_user)
        self.assertIs(resolved, normal_user)

    def test_access_control_for_team_and_user_roles(self) -> None:
        admin = SimpleNamespace(id="admin-1", role="admin", manager_id=None)
        mgr_a = SimpleNamespace(id="mgr-a", role="manager", manager_id=None)
        mgr_b = SimpleNamespace(id="mgr-b", role="manager", manager_id=None)
        member_a = SimpleNamespace(id="user-a", role="user", manager_id="mgr-a")
        member_b = SimpleNamespace(id="user-b", role="user", manager_id="mgr-b")

        assessment_a = SimpleNamespace(id="a1", manager_id="user-a", assessment_type="self")

        # User sees only own assessment
        self.assertTrue(_can_access(assessment_a, member_a, member_a))
        self.assertTrue(_can_access_assessment(assessment_a, member_a, member_a))
        self.assertFalse(_can_access(assessment_a, member_a, member_b))
        self.assertFalse(_can_access_assessment(assessment_a, member_a, member_b))

        # Manager A sees their team member's assessment; Manager B does not
        self.assertTrue(_can_access(assessment_a, member_a, mgr_a))
        self.assertTrue(_can_access_assessment(assessment_a, member_a, mgr_a))
        self.assertFalse(_can_access(assessment_a, member_a, mgr_b))
        self.assertFalse(_can_access_assessment(assessment_a, member_a, mgr_b))

        # Admin sees everything
        self.assertTrue(_can_access(assessment_a, member_a, admin))
        self.assertTrue(_can_access_assessment(assessment_a, member_a, admin))

    def test_audience_and_lmp_isolation(self) -> None:
        mgr = SimpleNamespace(id="mgr-1", role="manager")
        member = SimpleNamespace(id="user-1", role="user")
        admin = SimpleNamespace(id="admin-1", role="admin")

        member_test = SimpleNamespace(manager_id="user-1", assessment_type="self")
        mgr_self_test = SimpleNamespace(manager_id="mgr-1", assessment_type="self")
        invited_test = SimpleNamespace(manager_id="mgr-1", assessment_type="invited")

        # Normal user ALWAYS gets candidate audience and NO LMP
        self.assertEqual(_resolve_audience_and_lmp(member_test, member), ("candidate", False))

        # Manager viewing team member's test gets manager audience + LMP
        self.assertEqual(_resolve_audience_and_lmp(member_test, mgr), ("manager", True))

        # Manager viewing own self test gets manager audience, no LMP
        self.assertEqual(_resolve_audience_and_lmp(mgr_self_test, mgr), ("manager", False))

        # Manager viewing legacy invited test gets manager audience + LMP
        self.assertEqual(_resolve_audience_and_lmp(invited_test, mgr), ("manager", True))

        # Admin viewing team member's test gets manager audience + LMP
        self.assertEqual(_resolve_audience_and_lmp(member_test, admin), ("manager", True))


if __name__ == "__main__":
    unittest.main()
