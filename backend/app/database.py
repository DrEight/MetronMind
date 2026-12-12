from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.pool import NullPool

from app.config import neon_ssl_context, settings

engine = create_async_engine(
    settings.async_database_url,
    echo=False,
    # Serverless instances must not hold their own pools: Neon's PgBouncer
    # (pooled DATABASE_URL) does the pooling across all instances.
    poolclass=NullPool,
    # Neon requires TLS. The pooled endpoint runs PgBouncer in transaction mode,
    # which does not support asyncpg's prepared-statement cache.
    connect_args={"ssl": neon_ssl_context(), "statement_cache_size": 0},
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncSession:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
