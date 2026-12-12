# MetronMind

Psychometric assessment webapp for managers. Administers a 256-question test and computes 10 psychological trait scores.

## Architecture

- **Backend**: FastAPI + SQLAlchemy async (Python 3.12)
- **Frontend**: React + Vite (Node.js)
- **Database**: Neon Postgres (org DrEight, project `metronmind`, branch `main`) — shared by local and cloud

## Prerequisites

- Python 3.12
- Node.js 18+
- A Neon Postgres connection string (the same one is used locally and in the cloud)

## Running Locally

### Test before release: `vercel dev` (recommended)

Runs the frontend and backend on your machine with the same routing as production
(`vercel.json`), against the cloud Neon database and the Vercel Blob store.

```sh
# one-time setup
npm i -g vercel && vercel login
vercel link --project metronmind          # writes .vercel/ and .env.local (gitignored)
vercel env pull                           # refreshes .env.local (Blob token, OIDC)
/opt/homebrew/bin/python3.12 -m venv backend/.venv   # vercel dev reuses this venv
backend/.venv/bin/pip install -r backend/requirements.txt
cp backend/.env.example backend/.env      # fill DATABASE_URL, JWT_SECRET_KEY, OPENROUTER_*

# every time
vercel dev                                # http://localhost:3000
```

`backend/.venv` must be Python 3.12, like production: if it is missing, `vercel dev`
creates it with the default `python3`, which may be older. Local runs write to the
**production** database and Blob store, so use test data and clean it up afterwards.
To try changes on Vercel's infrastructure without releasing, push a branch: every
branch gets its own preview URL with the production configuration.

The manual setup below (uvicorn + Vite dev server) still works when you only need one
side.

### 1. Database

The database is a Neon Postgres project (`metronmind`, branch `main`). Local and cloud use the
**same** database, so local runs read/write the same data as production. Copy the connection
strings from the Neon Console (or `neon connection-string`) into `backend/.env`.
The schema is managed by Alembic (step 2).

### 2. Backend

```sh
cd backend

# Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env and fill in the required values (see below)

# Run database migrations
alembic upgrade head

# (first time only) create the default admin user
python create_admin_all_startup.py

# Start the API server
uvicorn app.main:app --reload
# API available at http://localhost:8000
# Interactive docs at http://localhost:8000/docs
```

#### Backend `.env` variables

```env
# Neon pooled connection string (app runtime)
DATABASE_URL=postgresql://<user>:<password>@<endpoint>-pooler.<region>.aws.neon.tech/<db>?sslmode=require
# Neon direct connection string (Alembic migrations; falls back to DATABASE_URL)
DATABASE_URL_UNPOOLED=postgresql://<user>:<password>@<endpoint>.<region>.aws.neon.tech/<db>?sslmode=require
JWT_SECRET_KEY=<256-bit-hex — generate with: openssl rand -hex 32>
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173

# Optional — leave empty for local dev (magic links are printed to stdout)
RESEND_API_KEY=
EMAIL_SENDER_ADDRESS=
```

### 3. Frontend

```sh
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
# App available at http://localhost:5173
```

`frontend/.env.development` points the dev build at `http://localhost:8000`; the Vite dev
server also proxies `/api` to the backend.

## Deploying (Vercel)

The app is one Vercel project using Vercel Services (`vercel.json`): the `frontend`
service serves the Vite build and the `backend` service runs FastAPI for `/api/*` and
`/health`. Production is `https://metronmind.ottoboni.cloud`; every push to `master`
deploys it, other branches get preview URLs.

- Set the backend variables above in the Vercel project, with
  `FRONTEND_URL=https://metronmind.ottoboni.cloud` and `RESEND_API_KEY`.
- Connect a **private** Vercel Blob store to the project (adds `BLOB_STORE_ID`).
- Deploys do not run migrations: run `alembic upgrade head` from `backend/` first.

## Routes

| Path | Description | Access |
|------|-------------|--------|
| `/login` | Login page | Public |
| `/admin` | Admin dashboard | Admin role |
| `/manager` | Manager dashboard | Manager role |
| `/manager/assessments/:id` | Assessment detail | Manager role |
| `/manager/results/:id` | Results view | Manager role |
| `/assessment?t=<token>` | Questionnaire | Candidate (magic link) |

## API

All endpoints live under `/api/v1`. Health check: `GET /health`.

See [`backend/api_list.md`](backend/api_list.md) for the full endpoint reference.
