"""add answers_blob_id to assessments

Revision ID: 0002
Revises: 0001
Create Date: 2026-03-15 00:00:00.000000
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0002"
down_revision: str | None = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "assessments",
        sa.Column("answers_blob_id", sa.String(36), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("assessments", "answers_blob_id")
