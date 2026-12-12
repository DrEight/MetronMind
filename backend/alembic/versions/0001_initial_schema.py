"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-03-15 00:00:00.000000

Creates all five MetronMind tables for Postgres (Neon). Primary keys are
VARCHAR(36) UUID strings (matching the SQLAlchemy models) and timestamps are
naive UTC.
"""

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "0001"
down_revision: str | None = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE users (
            id              VARCHAR(36)      PRIMARY KEY DEFAULT gen_random_uuid()::text,
            email           VARCHAR(254)    NOT NULL,
            hashed_password VARCHAR(255)    NOT NULL,
            full_name       VARCHAR(200)    NOT NULL,
            role            VARCHAR(20)     NOT NULL
                                CHECK (role IN ('admin', 'manager')),
            is_active       BOOLEAN          NOT NULL DEFAULT TRUE,
            created_at      TIMESTAMP        NOT NULL DEFAULT (now() AT TIME ZONE 'utc'),
            updated_at      TIMESTAMP        NOT NULL DEFAULT (now() AT TIME ZONE 'utc'),
            CONSTRAINT uq_users_email UNIQUE (email)
        );
        """
    )

    op.execute(
        """
        CREATE TABLE assessments (
            id              VARCHAR(36)      PRIMARY KEY DEFAULT gen_random_uuid()::text,
            manager_id      VARCHAR(36)      NOT NULL
                                REFERENCES users(id) ON DELETE CASCADE,
            title           VARCHAR(300)    NOT NULL,
            candidate_email VARCHAR(254)    NOT NULL,
            candidate_name  VARCHAR(200)    NOT NULL,
            lmp_leadership          SMALLINT NULL
                                CHECK (lmp_leadership  BETWEEN 0 AND 100),
            lmp_maturita            SMALLINT NULL
                                CHECK (lmp_maturita    BETWEEN 0 AND 100),
            lmp_potenziale_crescita SMALLINT NULL
                                CHECK (lmp_potenziale_crescita BETWEEN 0 AND 100),
            status          VARCHAR(30)     NOT NULL DEFAULT 'invited'
                                CHECK (status IN ('invited','in_progress','submitted','scored')),
            created_at      TIMESTAMP        NOT NULL DEFAULT (now() AT TIME ZONE 'utc'),
            updated_at      TIMESTAMP        NOT NULL DEFAULT (now() AT TIME ZONE 'utc')
        );
        """
    )

    op.execute(
        """
        CREATE TABLE candidate_sessions (
            id               VARCHAR(36)      PRIMARY KEY DEFAULT gen_random_uuid()::text,
            assessment_id    VARCHAR(36)      NOT NULL
                                 REFERENCES assessments(id) ON DELETE CASCADE,
            token            VARCHAR(128)    NOT NULL,
            token_expires_at TIMESTAMP        NOT NULL,
            last_accessed_at TIMESTAMP        NULL,
            ip_address       VARCHAR(45)     NULL,
            created_at       TIMESTAMP        NOT NULL DEFAULT (now() AT TIME ZONE 'utc'),
            CONSTRAINT uq_candidate_sessions_assessment UNIQUE (assessment_id),
            CONSTRAINT uq_candidate_sessions_token      UNIQUE (token)
        );
        """
    )

    op.execute(
        """
        CREATE TABLE answers (
            id            VARCHAR(36)      PRIMARY KEY DEFAULT gen_random_uuid()::text,
            assessment_id VARCHAR(36)      NOT NULL
                              REFERENCES assessments(id) ON DELETE CASCADE,
            question_id   SMALLINT         NOT NULL
                              CHECK (question_id BETWEEN 1 AND 256),
            answer        CHAR(1)          NOT NULL
                              CHECK (answer IN ('A','B','C')),
            answered_at   TIMESTAMP        NOT NULL DEFAULT (now() AT TIME ZONE 'utc'),
            CONSTRAINT uq_assessment_question UNIQUE (assessment_id, question_id)
        );
        """
    )

    op.execute(
        """
        CREATE INDEX ix_answers_assessment ON answers(assessment_id);
        """
    )

    op.execute(
        """
        CREATE TABLE results (
            id                       VARCHAR(36)      PRIMARY KEY DEFAULT gen_random_uuid()::text,
            assessment_id            VARCHAR(36)      NOT NULL
                                         REFERENCES assessments(id),
            score_sch                SMALLINT NOT NULL,
            score_sti                SMALLINT NOT NULL,
            score_mot                SMALLINT NOT NULL,
            score_cdf                SMALLINT NOT NULL,
            score_eff                SMALLINT NOT NULL,
            score_efx                SMALLINT NOT NULL,
            score_qnr                SMALLINT NOT NULL,
            score_qlr                SMALLINT NOT NULL,
            score_svi                SMALLINT NOT NULL,
            score_par                SMALLINT NOT NULL,
            total_questions_answered SMALLINT NOT NULL,
            scored_at                TIMESTAMP NOT NULL DEFAULT (now() AT TIME ZONE 'utc'),
            CONSTRAINT uq_results_assessment UNIQUE (assessment_id)
        );
        """
    )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS results;")
    op.execute("DROP INDEX IF EXISTS ix_answers_assessment;")
    op.execute("DROP TABLE IF EXISTS answers;")
    op.execute("DROP TABLE IF EXISTS candidate_sessions;")
    op.execute("DROP TABLE IF EXISTS assessments;")
    op.execute("DROP TABLE IF EXISTS users;")
