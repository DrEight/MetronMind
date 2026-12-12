"""
create_admin_all_startup.py

Creates a default admin user on startup if one doesn't already exist.
Run from the backend/ directory:

    python create_admin_all_startup.py

Environment variables are loaded from .env (same as the app).
Customize ADMIN_EMAIL and ADMIN_PASSWORD below or via env vars.
"""

import asyncio
import os
import uuid
from datetime import datetime

import bcrypt
from sqlalchemy import select, text

from app.database import AsyncSessionLocal, engine
from app.models.user import User

ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@metronmind.com")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "Admin1234!")
ADMIN_FULL_NAME = os.getenv("ADMIN_FULL_NAME", "Admin")


async def create_admin() -> None:
    async with AsyncSessionLocal() as session:
        # Check if an admin already exists
        result = await session.execute(
            select(User).where(User.email == ADMIN_EMAIL)
        )
        existing = result.scalar_one_or_none()

        if existing:
            print(f"[INFO] Admin user '{ADMIN_EMAIL}' already exists — skipping.")
            return

        hashed = bcrypt.hashpw(ADMIN_PASSWORD.encode(), bcrypt.gensalt()).decode()

        admin = User(
            id=str(uuid.uuid4()),
            email=ADMIN_EMAIL,
            hashed_password=hashed,
            full_name=ADMIN_FULL_NAME,
            role="admin",
            is_active=True,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )

        session.add(admin)
        await session.commit()
        print(f"[OK] Admin user created: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")


async def main() -> None:
    print("[INFO] Connecting to database…")
    # Quick connectivity check
    async with engine.connect() as conn:
        await conn.execute(text("SELECT 1"))
    print("[INFO] Connected.")
    await create_admin()
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
