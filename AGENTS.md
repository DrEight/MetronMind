# MetronMind — Claude Code Context

## Project Overview
Psychometric assessment webapp for managers. Administers a 256-question test (A/B/C answers) and computes 10 psychological trait scores (SCH, STI, MOT, CDF, EFF, EFX, QNR, QLR, SVI, PAR) on a 0–200 scale.

## Architecture
- **Hosting**: one Vercel project (Vercel Services, `vercel.json`) at `https://metronmind.ottoboni.cloud` — push to `master` deploys production
- **Backend**: FastAPI + SQLAlchemy async (asyncpg, `NullPool`) → Vercel Python function (service `backend`, routes `/api/*` and `/health`)
- **Frontend**: React + Vite → Vercel static build (service `frontend`, SPA fallback to `index.html`)
- **File storage**: Vercel Blob (private store) — answers and result JSON archives
- **Email**: Resend — candidate magic links
- **Database**: Neon Postgres (org DrEight `org-gentle-glade-27026954`, project `metronmind` / `aged-cell-12340596`, branch `main`) — one database shared by local dev and cloud — 5 tables: users, assessments, candidate_sessions, answers, results

## Roles & Auth
- **Admin**: email + password (JWT) — manages accounts
- **Manager**: email + password (JWT) — invites/manages team members (`role='user'`), views own & team results
- **User (Team Member)**: email + password (JWT, linked via `users.manager_id`) — forced password change on first login, takes personal tests, views own profile & chats with AI (`candidate` audience)
- **Candidate (legacy)**: magic link token (`X-Candidate-Token` header)

## Dev Commands

### Full stack locally (recommended before releasing)
```sh
vercel dev    # repo root → http://localhost:3000, same routing as production; cloud Neon DB + Vercel Blob
```
`backend/.venv` must be Python 3.12 (`/opt/homebrew/bin/python3.12 -m venv backend/.venv`); `vercel dev` reuses it. Local runs hit production data. Pushing a non-`master` branch creates a preview deployment.

### Backend
```sh
cd backend
cp .env.example .env          # fill DATABASE_URL, JWT_SECRET_KEY
# Local (Python 3.12):
pip install -r requirements.txt
uvicorn app.main:app --reload
# DB migrations:
alembic upgrade head
# Tests:
pip install -r requirements-dev.txt
python -m unittest discover -s tests
```

### Database Migration Policy
- Alembic is the source of truth for database schema evolution.
- When a task adds, removes, or changes a SQLAlchemy model column, table, constraint, or index, the agent MUST create or update the corresponding Alembic migration in `backend/alembic/versions/`.
- When pending migrations are required by the code being run, the agent MUST run `alembic upgrade head` from `backend/` automatically and verify the result with `alembic current`.
- Before starting or testing the backend after schema-related changes, the agent MUST check whether the configured database is at the Alembic head and apply pending upgrades when needed.
- The agent MUST report which migrations were applied. If the database cannot be reached, it must report that clearly instead of silently continuing.
- Never run `alembic downgrade`, `alembic stamp`, or edit/drop production data automatically. These operations require explicit user approval because they can hide schema drift or cause data loss.

### Frontend
```sh
cd frontend
npm install
npm run dev                   # Vite on :5173, proxies /api → :8000
npm run build                 # production build
```

## API Base
All endpoints live under `/api/v1`. Health check: `GET /health`.

**IMPORTANT: `backend/api_list.md` is the authoritative list of all REST API endpoints. You MUST keep it up to date whenever you add, remove, or change any backend route.**

## Key Design Decisions
- Candidates are NOT in the `users` table — they have no account
- Magic link token: `secrets.token_hex(64)` stored in `candidate_sessions.token`, valid 30 days
- Answers use upsert semantics (Postgres `INSERT ... ON CONFLICT`) — partial saves allowed at any time
- Scoring runs synchronously on `POST /candidate/submit` — backend only
- LMP percentages (leadership, maturita, potenziale_crescita) are manager-entered, must sum to 100
- Email service falls back to stdout if `RESEND_API_KEY` is unset
- Blob service falls back to logging when neither `BLOB_STORE_ID` nor `BLOB_READ_WRITE_TOKEN` is in the process environment
- Deploys never run Alembic: apply migrations from `backend/` with `alembic upgrade head` before pushing code that needs them
- the frontend language is italian.


## Scoring and Profile Limits
`backend/app/services/scoring_service.py` is the single source of truth for both trait scores and graph-zone classification. The implemented formula is versioned as `reverse_engineered_v1` because it was inferred from the available answer/result pair and reference reports rather than obtained from the proprietary specification.

### Trait score calculation
- Answer weights: `A = 2`, `B = 1`, `C = 0`.
- Direct mappings use the answer weight; inverse mappings use `2 - weight`.
- A question contributes to its primary trait and to its optional secondary trait with equal weight.
- Each trait is normalized independently to the `0–200` range using only its mapped answered contributions.
- `compute_scores()` is the stable public scoring interface.

### Out Point / Stress Zone / Strength Point limits
The normative boundaries are calibration constants; scores and selected zones are recalculated for every questionnaire.

| Traits | Out Point | Stress Zone | Strength Point |
|--------|-----------|-------------|----------------|
| `SCH`, `STI`, `MOT`, `CDF` | `< 80` | `80–119` | `>= 120` |
| `EFF`, `EFX` | `< 80` | `80–169` | `>= 170` |
| `QNR`, `QLR`, `SVI`, `PAR` | `< 80` | `80–99` | `>= 100` |

- `SCH` is dynamic: the respondent's `SCH` score is returned as `schematicita_threshold` and positions the circular Schematicità reference in the polar chart.
- The nine coloured wedges exclude `SCH`; `SCH` is represented by the reference circle. Consequently, the `out_points`, `stress_zone`, and `strength_points` lists contain only `STI` through `PAR`.
- Result payloads expose `profile_analysis`, including the model version, dynamic SCH threshold, per-trait zone, strength threshold, delta from SCH, and the three trait lists.
- `profile_analysis` is derived from persisted scores when the payload is built; it is not stored in extra database columns, so no migration is required for these derived values and historical results receive the current analysis.
- The frontend MUST consume `profile_analysis` from the backend. Do not duplicate scoring or threshold constants in React.
- The grey Out/Stress reference pie is rendered underneath the narrower red/blue/green score wedges.
- Manager-only AI context receives the non-diagnostic `strongly_self_enhancing_profile` warning when all six activation traits (`STI`, `MOT`, `CDF`, `EFF`, `EFX`, `QNR`) exceed SCH, at least five are Strength Points, and the profile has no Out Points. Candidate AI context MUST never receive this flag.
- Manager-only AI context also receives `agency_signal_v1`, a categorical indicator derived from perceived agency (`QNR`, `MOT`), realization (`EFX`, `EFF`, `STI`), and sustainability (`CDF`, `SCH`). It is interpretive, non-validated, and MUST never be sent to candidate AI context.
- Any future calibration change must update `compute_profile_analysis()`, `backend/tests/test_scoring_service.py`, this section, `AGENTS.md`, and the API documentation together.

## Key Source Files
- `question_mapping.json` — 256 questions with trait mappings (also copied to `backend/app/data/`)
- `examples/LO_result.json` — example result shape
- `answer_schema.json` — JSON schema for answer validation
- `backend/app/prompts/profile_interpretation_manual.md` — shared AI interpretation manual; appended at runtime to both audience-specific system prompts
- `backend/app/prompts/{manager,candidate}_system_prompt.txt` — audience tone, report structure, and chat behavior; do not duplicate trait semantics here
- `visualize.html` — original visualization (SVG polar chart ported to `PolarChart.jsx`)
- `Questionaire.html` — original questionnaire UX (ported to `QuestionnairePage.jsx`)

## Trait Names (Italian)
| Code | Name |
|------|------|
| SCH | Schematicità |
| STI | Stile di vita |
| MOT | Motivazione |
| CDF | Capacità di fronteggiare |
| EFF | Efficienza |
| EFX | Efficacia |
| QNR | Quantità responsabilità |
| QLR | Qualità responsabilità |
| SVI | Spazio vitale |
| PAR | Partecipazione |

## Route Map
```
/login                    → LoginPage (public)
/admin                    → AdminDashboardPage (role: admin)
/manager                  → ManagerDashboardPage (role: manager)
/manager/assessments/:id  → AssessmentDetailPage (role: manager)
/manager/results/:id      → ResultsPage (role: manager)
/results/:id              → ResultsPage (any authenticated user)
/test                     → QuestionnairePage selfMode (any authenticated user)
/assessment?t=<token>     → QuestionnairePage (candidate, no JWT)
/assessment/results?t=<token> → ResultsPage candidate (candidate, no JWT)
/                         → redirect based on role
```

## Environment Variables

### Backend
| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Neon pooled connection string (`postgresql://…-pooler…?sslmode=require`) — app runtime |
| `DATABASE_URL_UNPOOLED` | Neon direct connection string — Alembic migrations (falls back to `DATABASE_URL`) |
| `JWT_SECRET_KEY` | 256-bit hex (`openssl rand -hex 32`) |
| `JWT_ALGORITHM` | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` |
| `BLOB_STORE_ID` | Vercel Blob store — set automatically on Vercel when the store is connected (process env, not `.env`) |
| `BLOB_READ_WRITE_TOKEN` | Optional, local only — Vercel Blob token exported in the shell to test uploads |
| `RESEND_API_KEY` | Resend API key — leave empty in dev for stdout fallback |
| `EMAIL_SENDER_ADDRESS` | Verified sender address |
| `FRONTEND_URL` | Used to construct magic link URLs |
| `CORS_ORIGINS` | Comma-separated allowed origins |
| `OPENROUTER_API_KEY` | OpenRouter API key for AI result analysis/chat — server-side only, never sent to the frontend |
| `OPENROUTER_MODEL` | OpenRouter model id (e.g. `openai/gpt-5.6-terra`) |

### Frontend
| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Optional backend origin; leave unset to call the same-origin `/api` (production, `vercel dev`, and the Vite dev proxy) |
