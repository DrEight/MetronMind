from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import settings
from app.database import engine
from app.routers import auth, assessments, candidate, results, users
from app.services import question_service

_DATA_DIR = Path(__file__).parent / "data"


@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- Startup ---
    # Test DB connection
    async with engine.connect() as conn:
        await conn.execute(text("SELECT 1"))

    # Load question mapping into memory
    question_service.load_questions(_DATA_DIR)

    yield

    # --- Shutdown ---
    await engine.dispose()


app = FastAPI(
    title="MetronMind API",
    version="1.0.0",
    description="Psychometric assessment platform backend",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
API_PREFIX = "/api/v1"
app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(users.router, prefix=API_PREFIX)
app.include_router(assessments.router, prefix=API_PREFIX)
app.include_router(candidate.router, prefix=API_PREFIX)
app.include_router(results.router, prefix=API_PREFIX)


@app.get("/health", tags=["health"])
async def health_check() -> dict:
    """Liveness probe — also verifies the DB connection."""
    async with engine.connect() as conn:
        await conn.execute(text("SELECT 1"))
    return {"status": "ok", "db": "ok"}
