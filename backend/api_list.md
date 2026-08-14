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
| POST | `/api/v1/auth/login` | None | Login with email/password → access token, refresh token, and user profile |
| POST | `/api/v1/auth/refresh` | Refresh token (Bearer) | Obtain fresh tokens and user profile |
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
| GET | `/api/v1/assessments` | JWT | List assessments with type and owner (admin sees all; managers see own) |
| POST | `/api/v1/assessments` | JWT (manager) | Create assessment, generate magic link, send invite email |
| POST | `/api/v1/assessments/self` | JWT | Resume the user's incomplete personal test or create one; returns persisted answers |
| GET | `/api/v1/assessments/{assessment_id}` | JWT | Get assessment detail (ownership enforced) |
| GET | `/api/v1/assessments/{assessment_id}/questions` | JWT (self owner) | Get questions for a personal test |
| PUT | `/api/v1/assessments/{assessment_id}/answers` | JWT (self owner) | Save a page of personal-test answers using upsert semantics |
| POST | `/api/v1/assessments/{assessment_id}/submit` | JWT (self owner) | Validate all 256 answers, score, derive the dynamic profile analysis, and complete a personal test |
| DELETE | `/api/v1/assessments/{assessment_id}` | JWT | Delete assessment (ownership enforced) |
| PATCH | `/api/v1/assessments/{assessment_id}/lmp` | JWT | Update LMP percentages (`leadership + maturita + potenziale_crescita = 100`) |
| POST | `/api/v1/assessments/{assessment_id}/resend-invite` | JWT | Resend magic link email to candidate |

---

## Candidate (`/api/v1/candidate`) — magic link token

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/candidate/session` | Candidate token | Get session info, answered IDs, and persisted answer values |
| GET | `/api/v1/candidate/questions` | Candidate token | Get full question map (256 questions with trait mappings) |
| PUT | `/api/v1/candidate/answers` | Candidate token | Upsert batch of answers (MSSQL MERGE — partial saves allowed) |
| POST | `/api/v1/candidate/submit` | Candidate token | Require all 256 answers, score, persist results, and return scores plus dynamic profile analysis |
| GET | `/api/v1/candidate/result` | Candidate token | Get the candidate-safe result summary (scores and profile analysis, without LMP) |

---

## Results (`/api/v1/results`) — admin/manager

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/results/{assessment_id}` | JWT | Get all 10 scores, backend-derived Out/Stress/Strength profile, dynamic Schematicità threshold, and LMP (ownership enforced) |

---

## Notes

- Trait scores: SCH, STI, MOT, CDF, EFF, EFX, QNR, QLR, SVI, PAR — each on 0–200 scale
- Scoring runs synchronously on submit; submission is rejected unless all 256 questions have answers
- Submit/result payloads include `profile_analysis`: the dynamic `schematicita_threshold`, per-trait zone and thresholds, and the `out_points`, `stress_zone`, and `strength_points` trait lists
- Result JSON also uploaded to Azure Blob Storage container `results` as `{assessment_id}.json`; falls back to stdout log when `AZURE_BLOB_STORAGE_CONNECTION_STRING` is unset
- Source files for routes: `backend/app/routers/{auth,users,assessments,candidate,results}.py`
