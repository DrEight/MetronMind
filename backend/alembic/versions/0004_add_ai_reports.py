"""add ai analyses and chat messages

Revision ID: 0004
Revises: 0003
Create Date: 2026-08-14 00:00:00.000000
"""

from alembic import op

revision: str = "0004"
down_revision: str | None = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE ai_analyses (
            id            VARCHAR(36)  PRIMARY KEY DEFAULT gen_random_uuid()::text,
            assessment_id VARCHAR(36)  NOT NULL
                              REFERENCES assessments(id) ON DELETE CASCADE,
            audience      VARCHAR(10)  NOT NULL
                              CHECK (audience IN ('manager', 'candidate')),
            content       TEXT         NOT NULL,
            model         VARCHAR(100) NOT NULL,
            generated_at  TIMESTAMP    NOT NULL DEFAULT (now() AT TIME ZONE 'utc'),
            CONSTRAINT uq_ai_analyses_assessment_audience UNIQUE (assessment_id, audience)
        );
        """
    )

    op.execute(
        """
        CREATE TABLE ai_chat_messages (
            id            VARCHAR(36)  PRIMARY KEY DEFAULT gen_random_uuid()::text,
            assessment_id VARCHAR(36)  NOT NULL
                              REFERENCES assessments(id) ON DELETE CASCADE,
            audience      VARCHAR(10)  NOT NULL
                              CHECK (audience IN ('manager', 'candidate')),
            role          VARCHAR(10)  NOT NULL
                              CHECK (role IN ('user', 'assistant')),
            content       TEXT         NOT NULL,
            created_at    TIMESTAMP    NOT NULL DEFAULT (now() AT TIME ZONE 'utc')
        );
        """
    )

    op.execute(
        """
        CREATE INDEX ix_ai_chat_messages_lookup
            ON ai_chat_messages(assessment_id, audience, created_at);
        """
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS ix_ai_chat_messages_lookup;")
    op.execute("DROP TABLE IF EXISTS ai_chat_messages;")
    op.execute("DROP TABLE IF EXISTS ai_analyses;")
