# Deploy MetronMind on Vercel — design

Date: 2026-12-12

## Goal

Run the whole app on Vercel at `https://metronmind.ottoboni.cloud`, replacing Azure
Static Web Apps (frontend), Azure Container Apps (backend), Azure Blob Storage and
Azure Communication Services. The database stays on Neon (project `metronmind`,
branch `main`), shared by local development and production.

## Architecture

One Vercel project linked to `github.com/DrEight/MetronMind`, using **Vercel Services**
(`vercel.json` → `services`):

| Service | Root | Runtime | Public routes |
|---------|------|---------|---------------|
| `frontend` | `frontend/` | Vite static build | everything else (SPA fallback to `/index.html`) |
| `backend` | `backend/` | Python 3.12, FastAPI `app.main:app` | `/api/*`, `/health` |

- Services forward the original path, so the FastAPI routes (`/api/v1/...`, `/health`)
  are unchanged.
- The frontend calls the API with relative URLs (`/api/v1`). In development the Vite
  proxy forwards `/api` to `localhost:8000`, so `VITE_API_BASE_URL` is optional.
- Security headers previously in `staticwebapp.config.json` move to the frontend service.
- Push to `master` deploys production; other branches get preview deployments.

## Backend changes for serverless

- SQLAlchemy engine uses `NullPool`; connection pooling is done by Neon's PgBouncer
  (pooled `DATABASE_URL`).
- No startup DB probe; the question map is loaded at import time instead of in the
  FastAPI lifespan.
- Default function max duration (300 s) covers the OpenRouter call (90 s timeout).
- Alembic migrations are never run by the deploy; they stay an explicit
  `alembic upgrade head` from `backend/` (see AGENTS.md migration policy).

## Storage: Vercel Blob (private store)

- `answers/{uuid}.json` (id stored in `assessments.answers_blob_id`) and
  `results/{assessment_id}.json`, same layout as on Azure.
- SDK: `vercel-blob`. On Vercel, credentials come from the connected store
  (`BLOB_STORE_ID` + OIDC). Locally, set `BLOB_READ_WRITE_TOKEN` in the environment or
  leave it unset to log instead of uploading.
- Upload failures are logged and never fail the submit, as before.
- Existing Azure blobs are not migrated (Neon has no assessments yet).

## Email: Resend

- `email_service.py` sends the magic link via Resend when `RESEND_API_KEY` is set,
  otherwise prints it (dev fallback, unchanged).
- Sender `noreply@ottoboni.cloud`; the domain is verified in Resend with DNS records.

## DNS (Aruba)

DNS stays on Aruba. Google Workspace MX/TXT records on `ottoboni.cloud` are untouched.

| Name | Type | Value |
|------|------|-------|
| `metronmind` | CNAME | value shown by Vercel (`cname.vercel-dns.com` or project-specific) |
| `resend._domainkey` | TXT | DKIM key from Resend |
| `send` | MX + TXT (SPF) | values from Resend |

## Environment variables (Vercel project)

`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `JWT_SECRET_KEY`, `JWT_ALGORITHM`,
`ACCESS_TOKEN_EXPIRE_MINUTES`, `REFRESH_TOKEN_EXPIRE_DAYS`, `OPENROUTER_API_KEY`,
`OPENROUTER_MODEL`, `RESEND_API_KEY`, `EMAIL_SENDER_ADDRESS`,
`FRONTEND_URL=https://metronmind.ottoboni.cloud`, `CORS_ORIGINS` (same origin; kept for
local dev). `BLOB_STORE_ID` is added by Vercel when the store is connected.

## Removed

`.github/workflows/azure-static-web-apps-*.yml`, `frontend/staticwebapp.config.json`,
`backend/Dockerfile`, Azure SDK dependencies and settings.
