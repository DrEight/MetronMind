from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.dependencies import require_role
from app.models.user import User
from app.schemas.user import UserCreate, UserCreatedResponse, UserRead, UserUpdate
from app.services.auth_service import generate_temporary_password, hash_password
from app.services.email_service import send_account_invite

router = APIRouter(prefix="/users", tags=["users"])

_admin_dep = require_role("admin")


@router.get("", response_model=list[UserRead])
async def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(_admin_dep),
) -> list[UserRead]:
    result = await db.execute(
        select(User)
        .order_by(User.created_at.desc(), User.id)
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()


@router.post("", response_model=UserCreatedResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    body: UserCreate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(_admin_dep),
) -> UserCreatedResponse:
    # Check email uniqueness
    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    if body.role not in ("admin", "manager", "user"):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="role must be 'admin', 'manager', or 'user'",
        )

    manager_id_str = str(body.manager_id) if body.manager_id else None
    if manager_id_str:
        mgr_res = await db.execute(select(User).where(User.id == manager_id_str))
        mgr = mgr_res.scalar_one_or_none()
        if mgr is None or mgr.role not in ("manager", "admin"):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Invalid manager_id",
            )

    temp_password = body.password.strip() if body.password and body.password.strip() else generate_temporary_password()

    user = User(
        email=body.email,
        hashed_password=hash_password(temp_password),
        full_name=body.full_name.strip(),
        role=body.role,
        must_change_password=True,
        manager_id=manager_id_str,
    )
    db.add(user)
    await db.flush()
    await db.refresh(user)

    login_url = f"{settings.FRONTEND_URL.rstrip('/')}/login"
    await send_account_invite(
        email=user.email,
        full_name=user.full_name,
        temporary_password=temp_password,
        login_url=login_url,
        invited_by=admin.full_name,
    )

    return UserCreatedResponse(
        **UserRead.model_validate(user).model_dump(),
        temporary_password=temp_password,
    )


@router.get("/{user_id}", response_model=UserRead)
async def get_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(_admin_dep),
) -> UserRead:
    result = await db.execute(select(User).where(User.id == str(user_id)))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user


@router.patch("/{user_id}", response_model=UserRead)
async def update_user(
    user_id: UUID,
    body: UserUpdate,
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(_admin_dep),
) -> UserRead:
    result = await db.execute(select(User).where(User.id == str(user_id)))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    update_data = body.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)
    user.updated_at = datetime.utcnow()

    db.add(user)
    await db.flush()
    await db.refresh(user)
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(_admin_dep),
) -> None:
    """Soft-delete: set is_active=False."""
    result = await db.execute(select(User).where(User.id == str(user_id)))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user.is_active = False
    user.updated_at = datetime.utcnow()
    db.add(user)
