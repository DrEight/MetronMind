"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-03-15 00:00:00.000000

Creates all five MetronMind tables using raw SQL so that MSSQL-specific
syntax (NEWID, SYSUTCDATETIME, TINYINT constraints, MERGE-compatible schema)
is preserved exactly.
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
            id              UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
            email           NVARCHAR(254)    NOT NULL,
            hashed_password NVARCHAR(255)    NOT NULL,
            full_name       NVARCHAR(200)    NOT NULL,
            role            NVARCHAR(20)     NOT NULL
                                CHECK (role IN ('admin', 'manager')),
            is_active       BIT              NOT NULL DEFAULT 1,
            created_at      DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
            updated_at      DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
            CONSTRAINT uq_users_email UNIQUE (email)
        );
        """
    )

    op.execute(
        """
        CREATE TABLE assessments (
            id              UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
            manager_id      UNIQUEIDENTIFIER NOT NULL
                                REFERENCES users(id) ON DELETE CASCADE,
            title           NVARCHAR(300)    NOT NULL,
            candidate_email NVARCHAR(254)    NOT NULL,
            candidate_name  NVARCHAR(200)    NOT NULL,
            lmp_leadership          TINYINT  NULL
                                CHECK (lmp_leadership  BETWEEN 0 AND 100),
            lmp_maturita            TINYINT  NULL
                                CHECK (lmp_maturita    BETWEEN 0 AND 100),
            lmp_potenziale_crescita TINYINT  NULL
                                CHECK (lmp_potenziale_crescita BETWEEN 0 AND 100),
            status          NVARCHAR(30)     NOT NULL DEFAULT 'invited'
                                CHECK (status IN ('invited','in_progress','submitted','scored')),
            created_at      DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
            updated_at      DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME()
        );
        """
    )

    op.execute(
        """
        CREATE TABLE candidate_sessions (
            id               UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
            assessment_id    UNIQUEIDENTIFIER NOT NULL
                                 REFERENCES assessments(id) ON DELETE CASCADE,
            token            NVARCHAR(128)    NOT NULL,
            token_expires_at DATETIME2        NOT NULL,
            last_accessed_at DATETIME2        NULL,
            ip_address       NVARCHAR(45)     NULL,
            created_at       DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
            CONSTRAINT uq_candidate_sessions_assessment UNIQUE (assessment_id),
            CONSTRAINT uq_candidate_sessions_token      UNIQUE (token)
        );
        """
    )

    op.execute(
        """
        CREATE TABLE answers (
            id            UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
            assessment_id UNIQUEIDENTIFIER NOT NULL
                              REFERENCES assessments(id) ON DELETE CASCADE,
            question_id   SMALLINT         NOT NULL
                              CHECK (question_id BETWEEN 1 AND 256),
            answer        CHAR(1)          NOT NULL
                              CHECK (answer IN ('A','B','C')),
            answered_at   DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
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
            id                       UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
            assessment_id            UNIQUEIDENTIFIER NOT NULL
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
            scored_at                DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
            CONSTRAINT uq_results_assessment UNIQUE (assessment_id)
        );
        """
    )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS results;")
    op.execute("DROP INDEX IF EXISTS ix_answers_assessment ON answers;")
    op.execute("DROP TABLE IF EXISTS answers;")
    op.execute("DROP TABLE IF EXISTS candidate_sessions;")
    op.execute("DROP TABLE IF EXISTS assessments;")
    op.execute("DROP TABLE IF EXISTS users;")
