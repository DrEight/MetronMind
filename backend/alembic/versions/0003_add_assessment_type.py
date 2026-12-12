"""add assessment type

Revision ID: 0003
Revises: 0002
"""

from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("ALTER TABLE assessments ADD COLUMN assessment_type VARCHAR(20) NULL;")
    op.execute("UPDATE assessments SET assessment_type = 'invited';")
    op.execute(
        "ALTER TABLE assessments ALTER COLUMN assessment_type SET DEFAULT 'invited';"
    )
    op.execute("ALTER TABLE assessments ALTER COLUMN assessment_type SET NOT NULL;")
    op.execute(
        """
        ALTER TABLE assessments ADD CONSTRAINT ck_assessments_type
            CHECK (assessment_type IN ('invited', 'self'));
        """
    )


def downgrade() -> None:
    op.execute("ALTER TABLE assessments DROP CONSTRAINT ck_assessments_type;")
    op.execute("ALTER TABLE assessments DROP COLUMN assessment_type;")
