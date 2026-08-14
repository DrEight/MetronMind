# MetronMind

Psychometric assessment webapp for managers. Administers a 256-question test and computes 10 psychological trait scores.

## Architecture

- **Backend**: FastAPI + SQLAlchemy async (Python 3.12)
- **Frontend**: React + Vite (Node.js)
- **Database**: Azure SQL (MSSQL)

## Prerequisites

- Python 3.12
- Node.js 18+
- Microsoft ODBC Driver 18 for SQL Server (see below)
- An Azure SQL database (or local SQL Server instance)

### Installing the ODBC Driver 18

**macOS (Homebrew):**

```sh
brew tap microsoft/mssql-release https://github.com/microsoft/homebrew-mssql-release
brew update
HOMEBREW_ACCEPT_EULA=Y brew install msodbcsql18
```

**Linux (Debian/Ubuntu):**

```sh
curl https://packages.microsoft.com/keys/microsoft.asc | sudo apt-key add -
curl https://packages.microsoft.com/config/ubuntu/$(lsb_release -rs)/prod.list \
  | sudo tee /etc/apt/sources.list.d/mssql-release.list
sudo apt-get update
ACCEPT_EULA=Y sudo apt-get install -y msodbcsql18
```

**Windows:** Download the installer from [Microsoft's official page](https://learn.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server).

**Verify the driver is registered:**

```sh
odbcinst -q -d -n "ODBC Driver 18 for SQL Server"
# Expected output: [ODBC Driver 18 for SQL Server]
# If you see "Error: ... not found", the driver is not installed.
```

## Running Locally

### 1. Database

Apply the schema to your SQL Server instance:

```sh
# From the MetronMindSql directory
# Run the DDL script against your database
```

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

# Start the API server
uvicorn app.main:app --reload
# API available at http://localhost:8000
# Interactive docs at http://localhost:8000/docs
```

#### Backend `.env` variables

```env
DB_SERVER=<your-sql-server-hostname>
DB_NAME=<database-name>
DB_USER=<database-username>
DB_PASSWORD=<database-password>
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
