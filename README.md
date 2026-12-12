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

# Optional — leave empty for local dev (falls back to stdout)
AZURE_BLOB_STORAGE_CONNECTION_STRING=
AZURE_COMMUNICATION_EMAIL_CONNECTION_STRING=
EMAIL_SENDER_ADDRESS=
```

### 3. Frontend

```sh
cd frontend

# Install dependencies
npm install

# Configure environment variables
echo "VITE_API_BASE_URL=http://localhost:8000" > .env

# Start the dev server
npm run dev
# App available at http://localhost:5173
```

The Vite dev server proxies `/api` requests to the backend at `:8000`.

### 4. Running with Docker (backend only)

```sh
cd backend

docker build -t metronmind-api .
docker run -p 8000:8000 --env-file .env metronmind-api
```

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
