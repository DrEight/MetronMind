"""add user role, manager_id, and must_change_password

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-17 00:00:00.000000
"""

from alembic import op

revision: str = "0005"
down_revision: str | None = "0004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;")
    op.execute(
        """
        ALTER TABLE users
            ADD CONSTRAINT users_role_check
            CHECK (role IN ('admin', 'manager', 'user'));
        """
    )
    op.execute(
        """
        ALTER TABLE users
            ADD COLUMN must_change_password BOOLEAN NOT NULL DEFAULT FALSE;
        """
    )
    op.execute(
        """
        ALTER TABLE users
            ADD COLUMN manager_id VARCHAR(36) NULL
            REFERENCES users(id) ON DELETE SET NULL;
        """
    )
    op.execute(
        """
        CREATE INDEX ix_users_manager_id ON users(manager_id);
        """
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS ix_users_manager_id;")
    op.execute("ALTER TABLE users DROP COLUMN IF EXISTS manager_id;")
    op.execute("ALTER TABLE users DROP COLUMN IF EXISTS must_change_password;")
    op.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;")
    op.execute(
        """
        ALTER TABLE users
            ADD CONSTRAINT users_role_check
            CHECK (role IN ('admin', 'manager'));
        """
    )
