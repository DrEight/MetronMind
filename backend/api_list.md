# MetronMind — Backend REST API

All endpoints (except `/health`) are prefixed with `/api/v1`.

**Auth methods:**
- JWT Bearer token (`Authorization: Bearer <token>`) — admin, manager, user
- Magic link token (`X-Candidate-Token: <token>`) — legacy candidate sessions

> **Forced password change:** Any authenticated user with `must_change_password = true` receives `403 Forbidden` (`detail: "PASSWORD_CHANGE_REQUIRED"`) on all protected endpoints except `POST /api/v1/auth/change-password`, `GET /api/v1/auth/me`, and `POST /api/v1/auth/logout`.

---

## Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | None | Liveness probe — verifies DB connection |

---

## Auth (`/api/v1/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/v1/auth/login` | None | Login with email/password → access token, refresh token, and user profile (`must_change_password` included) |
| POST | `/api/v1/auth/refresh` | Refresh token (Bearer) | Obtain fresh tokens and user profile |
| GET | `/api/v1/auth/me` | JWT (allowed during password change) | Get current authenticated user profile |
| POST | `/api/v1/auth/change-password` | JWT (allowed during password change) | Verify current password, update password, clear `must_change_password`, return fresh tokens |
| POST | `/api/v1/auth/logout` | JWT (allowed during password change) | Logout (stateless — client discards tokens) |

---

## Users (`/api/v1/users`) — admin only

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/users` | JWT (admin) | List all users (query params: `skip`, `limit`) |
| POST | `/api/v1/users` | JWT (admin) | Create user (`admin`, `manager`, or `user`), auto-generate temporary password, set `must_change_password=true`, send invite email, return one-time `temporary_password` |
| GET | `/api/v1/users/{user_id}` | JWT (admin) | Get user by ID |
| PATCH | `/api/v1/users/{user_id}` | JWT (admin) | Partial update user |
| DELETE | `/api/v1/users/{user_id}` | JWT (admin) | Soft-delete user (`is_active=False`) |

---

## Team (`/api/v1/team`) — manager / admin

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/team` | JWT (admin/manager) | List team members (`role='user'`) belonging to the current manager (or all `user` accounts for admin) with latest test summary |
| POST | `/api/v1/team` | JWT (admin/manager) | Invite/create a team member (`role='user'`, `manager_id=current_user.id`, `must_change_password=true`), auto-generate temporary password, send invite email, return one-time `temporary_password` |
| DELETE | `/api/v1/team/{user_id}` | JWT (admin/manager) | Soft-delete (`is_active=False`) a team member owned by the current manager |

---

## Assessments (`/api/v1/assessments`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/assessments` | JWT (all roles) | List accessible assessments (admin: all; manager: own + team members' + legacy invited; user: own only) |
| POST | `/api/v1/assessments` | JWT (admin/manager) | Legacy: create invited assessment with magic link |
| POST | `/api/v1/assessments/self` | JWT (all roles) | Resume the user's incomplete personal test or create one; returns persisted answers |
| GET | `/api/v1/assessments/{assessment_id}` | JWT (all roles) | Get assessment detail (role/team visibility enforced) |
| GET | `/api/v1/assessments/{assessment_id}/questions` | JWT (self owner) | Get questions for an in-progress personal test (rejected with `409` once scored) |
| PUT | `/api/v1/assessments/{assessment_id}/answers` | JWT (self owner) | Save a page of personal-test answers using upsert semantics (rejected with `409` once scored) |
| POST | `/api/v1/assessments/{assessment_id}/submit` | JWT (self owner) | Validate all 256 answers, score, derive the dynamic profile analysis, and complete a personal test |
| DELETE | `/api/v1/assessments/{assessment_id}` | JWT (admin/manager) | Delete assessment (ownership/team enforced) |
| PATCH | `/api/v1/assessments/{assessment_id}/lmp` | JWT (admin/manager) | Update LMP percentages (`leadership + maturita + potenziale_crescita = 100`) |
| POST | `/api/v1/assessments/{assessment_id}/resend-invite` | JWT (admin/manager) | Legacy: resend magic link email to candidate |

---

## Candidate (`/api/v1/candidate`) — legacy magic link token

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/candidate/session` | Candidate token | Get session info, answered IDs, and persisted answer values |
| GET | `/api/v1/candidate/questions` | Candidate token | Get full question map (256 questions with trait mappings) |
| PUT | `/api/v1/candidate/answers` | Candidate token | Upsert batch of answers (Postgres `ON CONFLICT` — partial saves allowed) |
| POST | `/api/v1/candidate/submit` | Candidate token | Require all 256 answers, score, persist results, and return scores plus dynamic profile analysis |
| GET | `/api/v1/candidate/result` | Candidate token | Get the candidate-safe result summary (scores and profile analysis, without LMP) |
| GET | `/api/v1/candidate/ai-analysis` | Candidate token | Get the persisted candidate-facing AI report, or `null` if not yet generated |
| POST | `/api/v1/candidate/ai-analysis` | Candidate token | Generate (or regenerate) the candidate-facing AI report via OpenRouter and persist it |
| GET | `/api/v1/candidate/ai-chat` | Candidate token | Get the candidate's AI chat history for this assessment |
| POST | `/api/v1/candidate/ai-chat` | Candidate token | Send a chat message about the profile; persists both turns and returns the assistant reply |

---

## Results (`/api/v1/results`) — all authenticated roles

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/results/{assessment_id}` | JWT (all roles) | Get all 10 scores, backend-derived Out/Stress/Strength profile, dynamic Schematicità threshold, and (for manager/admin on team/invited tests) LMP |
| GET | `/api/v1/results/{assessment_id}/ai-analysis` | JWT (all roles) | Get the persisted AI report (`candidate` audience for `user` role, `manager` audience for `manager`/`admin`) |
| POST | `/api/v1/results/{assessment_id}/ai-analysis` | JWT (all roles) | Generate (or regenerate) the AI report via OpenRouter and persist it (`candidate` audience for `user` role, `manager` audience for `manager`/`admin`) |
| GET | `/api/v1/results/{assessment_id}/ai-chat` | JWT (all roles) | Get the AI chat history for this assessment (isolated by audience) |
| POST | `/api/v1/results/{assessment_id}/ai-chat` | JWT (all roles) | Send a chat message about the profile; persists both turns and returns the assistant reply (isolated by audience) |

---

## Notes

- Trait scores: SCH, STI, MOT, CDF, EFF, EFX, QNR, QLR, SVI, PAR — each on 0–200 scale
- Scoring runs synchronously on submit; submission is rejected unless all 256 questions have answers
- Submit/result payloads include `profile_analysis`: the dynamic `schematicita_threshold`, per-trait zone and thresholds, and the `out_points`, `stress_zone`, and `strength_points` trait lists
- Result JSON also uploaded to the private Vercel Blob store as `results/{assessment_id}.json` (answers as `answers/{answers_blob_id}.json`); falls back to a log line when Vercel Blob is not configured
- AI analysis/chat endpoints call OpenRouter (`OPENROUTER_API_KEY`/`OPENROUTER_MODEL` env vars, server-side only) using the audience prompt in `backend/app/prompts/{manager,candidate}_system_prompt.txt` plus the shared `backend/app/prompts/profile_interpretation_manual.md`, loaded fresh on every call. Manager AI context also receives LMP when available, cautious backend-derived interpretive flags, and the dynamic `agency_signal_v1` indicator; candidate AI context (used for both `user` accounts and legacy candidate tokens) receives none of these manager-only enrichments. Manager and candidate reports/chats are fully separate rows (`ai_analyses`/`ai_chat_messages` tables, keyed by `assessment_id` + `audience`) — a team member can never read the manager's report and vice versa. Chat history is server-owned: clients send only the new message text, never a message list
- Source files for routes: `backend/app/routers/{auth,users,team,assessments,candidate,results}.py`
