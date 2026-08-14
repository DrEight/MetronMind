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
    # Each statement must be its own batch: SQL Server compiles a whole batch
    # before executing any of it, so a later statement referencing the column
    # added by an earlier ALTER TABLE in the same batch fails to resolve.
    op.execute("ALTER TABLE assessments ADD assessment_type NVARCHAR(20) NULL;")
    op.execute("UPDATE assessments SET assessment_type = 'invited';")
    op.execute(
        "ALTER TABLE assessments ALTER COLUMN assessment_type NVARCHAR(20) NOT NULL;"
    )
    op.execute(
        """
        ALTER TABLE assessments ADD CONSTRAINT ck_assessments_type
            CHECK (assessment_type IN ('invited', 'self'));
        """
    )
    op.execute(
        """
        ALTER TABLE assessments ADD CONSTRAINT df_assessments_type
            DEFAULT 'invited' FOR assessment_type;
        """
    )


def downgrade() -> None:
    op.execute("ALTER TABLE assessments DROP CONSTRAINT ck_assessments_type;")
    op.execute("ALTER TABLE assessments DROP CONSTRAINT df_assessments_type;")
    op.execute("ALTER TABLE assessments DROP COLUMN assessment_type;")
