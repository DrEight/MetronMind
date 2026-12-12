import ssl
from pathlib import Path

import certifi
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import make_url

# libpq-only query parameters that asyncpg does not understand.
_LIBPQ_ONLY_PARAMS = ("sslmode", "channel_binding")


def to_asyncpg_url(url: str) -> str:
    """Convert a standard Postgres URL (as given by Neon) to a SQLAlchemy asyncpg URL.

    TLS is enabled through ``connect_args`` in app.database / alembic env, so the
    libpq-style ``sslmode`` / ``channel_binding`` parameters are stripped here.
    """
    if not url:
        raise RuntimeError("DATABASE_URL is not set (see backend/.env.example)")
    parsed = make_url(url).set(drivername="postgresql+asyncpg")
    query = {k: v for k, v in parsed.query.items() if k not in _LIBPQ_ONLY_PARAMS}
    return parsed.set(query=query).render_as_string(hide_password=False)


def neon_ssl_context() -> ssl.SSLContext:
    """TLS context for Neon, using certifi's CA bundle so verification also works
    with Python builds that do not ship system root certificates (e.g. python.org macOS)."""
    return ssl.create_default_context(cafile=certifi.where())


class Settings(BaseSettings):
    # Anchored to backend/ so it also loads when the process starts elsewhere
    # (e.g. `vercel dev` from the repo root). Process env vars take precedence.
    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parent.parent / ".env",
        env_file_encoding="utf-8",
    )

    # Database (Neon Postgres)
    # Pooled connection string (…-pooler host) — used by the running app.
    DATABASE_URL: str = ""
    # Direct (non-pooled) connection string — used by Alembic migrations.
    # Falls back to DATABASE_URL when unset.
    DATABASE_URL_UNPOOLED: str = ""

    @property
    def async_database_url(self) -> str:
        return to_asyncpg_url(self.DATABASE_URL)

    @property
    def async_migration_database_url(self) -> str:
        return to_asyncpg_url(self.DATABASE_URL_UNPOOLED or self.DATABASE_URL)

    # JWT
    JWT_SECRET_KEY: str = "changeme_use_openssl_rand_hex_32"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Email (Resend) — empty key prints magic links to stdout instead
    RESEND_API_KEY: str = ""
    EMAIL_SENDER_ADDRESS: str = "noreply@example.com"

    # OpenRouter (AI result analysis) — key and model are server-side only,
    # never exposed to the frontend
    OPENROUTER_API_KEY: str = ""
    OPENROUTER_MODEL: str = "openai/gpt-5.6-terra"

    # Frontend / CORS
    FRONTEND_URL: str = "http://localhost:5173"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
