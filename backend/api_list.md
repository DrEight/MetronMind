# MetronMind — Backend REST API

All endpoints (except `/health`) are prefixed with `/api/v1`.

**Auth methods:**
- JWT Bearer token (`Authorization: Bearer <token>`) — admin/manager
- Magic link token (`X-Candidate-Token: <token>`) — candidate

---

## Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | None | Liveness probe — verifies DB connection |

---

## Auth (`/api/v1/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/v1/auth/login` | None | Login with email/password → access + refresh tokens |
| POST | `/api/v1/auth/refresh` | Refresh token | Obtain new access token |
| POST | `/api/v1/auth/logout` | JWT | Logout (stateless — client discards tokens) |

---

## Users (`/api/v1/users`) — admin only

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/users` | JWT (admin) | List all users (query params: `skip`, `limit`) |
| POST | `/api/v1/users` | JWT (admin) | Create user (admin or manager role) |
| GET | `/api/v1/users/{user_id}` | JWT (admin) | Get user by ID |
| PATCH | `/api/v1/users/{user_id}` | JWT (admin) | Partial update user |
| DELETE | `/api/v1/users/{user_id}` | JWT (admin) | Soft-delete user (`is_active=False`) |

---

## Assessments (`/api/v1/assessments`) — admin/manager

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/assessments` | JWT | List assessments (admin sees all; managers see own) |
| POST | `/api/v1/assessments` | JWT (manager) | Create assessment, generate magic link, send invite email |
| GET | `/api/v1/assessments/{assessment_id}` | JWT | Get assessment detail (ownership enforced) |
| DELETE | `/api/v1/assessments/{assessment_id}` | JWT | Delete assessment (ownership enforced) |
| PATCH | `/api/v1/assessments/{assessment_id}/lmp` | JWT | Update LMP percentages (`leadership + maturita + potenziale_crescita = 100`) |
| POST | `/api/v1/assessments/{assessment_id}/resend-invite` | JWT | Resend magic link email to candidate |

---

## Candidate (`/api/v1/candidate`) — magic link token

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/candidate/session` | Candidate token | Get session info: assessment metadata + already-answered question IDs |
| GET | `/api/v1/candidate/questions` | Candidate token | Get full question map (256 questions with trait mappings) |
| PUT | `/api/v1/candidate/answers` | Candidate token | Upsert batch of answers (MSSQL MERGE — partial saves allowed) |
| POST | `/api/v1/candidate/submit` | Candidate token | Submit assessment, run scoring, persist results |

---

## Results (`/api/v1/results`) — admin/manager

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/results/{assessment_id}` | JWT | Get scored results: all 10 trait scores (0–200) + LMP (ownership enforced) |

---

## Notes

- Trait scores: SCH, STI, MOT, CDF, EFF, EFX, QNR, QLR, SVI, PAR — each on 0–200 scale
- Scoring runs synchronously on submit; `compute_scores()` in `app/services/scoring_service.py` (currently stub returning zeros)
- Source files for routes: `backend/app/routers/{auth,users,assessments,candidate,results}.py`
