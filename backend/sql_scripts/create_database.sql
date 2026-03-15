-- MetronMind — Full DDL for Azure SQL (MSSQL)
-- Run this script on a fresh database to create all tables from scratch.
-- Idempotent: each statement is guarded by IF OBJECT_ID(...) IS NULL.
-- Execute with a user that has CREATE TABLE / CREATE INDEX privileges.

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. users
-- ─────────────────────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.users (
        id              UNIQUEIDENTIFIER NOT NULL PRIMARY KEY DEFAULT NEWID(),
        email           NVARCHAR(254)    NOT NULL,
        hashed_password NVARCHAR(255)    NOT NULL,
        full_name       NVARCHAR(200)    NOT NULL,
        role            NVARCHAR(20)     NOT NULL
                            CONSTRAINT chk_users_role CHECK (role IN ('admin', 'manager')),
        is_active       BIT              NOT NULL DEFAULT 1,
        created_at      DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
        updated_at      DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT uq_users_email UNIQUE (email)
    );
END;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. assessments
-- ─────────────────────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.assessments', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.assessments (
        id                      UNIQUEIDENTIFIER NOT NULL PRIMARY KEY DEFAULT NEWID(),
        manager_id              UNIQUEIDENTIFIER NOT NULL
                                    CONSTRAINT fk_assessments_manager
                                    REFERENCES dbo.users(id) ON DELETE CASCADE,
        title                   NVARCHAR(300)    NOT NULL,
        candidate_email         NVARCHAR(254)    NOT NULL,
        candidate_name          NVARCHAR(200)    NOT NULL,
        lmp_leadership          TINYINT          NULL
                                    CONSTRAINT chk_assessments_leadership
                                    CHECK (lmp_leadership BETWEEN 0 AND 100),
        lmp_maturita            TINYINT          NULL
                                    CONSTRAINT chk_assessments_maturita
                                    CHECK (lmp_maturita BETWEEN 0 AND 100),
        lmp_potenziale_crescita TINYINT          NULL
                                    CONSTRAINT chk_assessments_potenziale
                                    CHECK (lmp_potenziale_crescita BETWEEN 0 AND 100),
        answers_blob_id         NVARCHAR(36)     NULL,
        status                  NVARCHAR(30)     NOT NULL DEFAULT 'invited'
                                    CONSTRAINT chk_assessments_status
                                    CHECK (status IN ('invited','in_progress','submitted','scored')),
        created_at              DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
        updated_at              DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME()
    );
END;

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. candidate_sessions
-- ─────────────────────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.candidate_sessions', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.candidate_sessions (
        id               UNIQUEIDENTIFIER NOT NULL PRIMARY KEY DEFAULT NEWID(),
        assessment_id    UNIQUEIDENTIFIER NOT NULL
                             CONSTRAINT fk_candidate_sessions_assessment
                             REFERENCES dbo.assessments(id) ON DELETE CASCADE,
        token            NVARCHAR(128)    NOT NULL,
        token_expires_at DATETIME2        NOT NULL,
        last_accessed_at DATETIME2        NULL,
        ip_address       NVARCHAR(45)     NULL,
        created_at       DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT uq_candidate_sessions_assessment UNIQUE (assessment_id),
        CONSTRAINT uq_candidate_sessions_token      UNIQUE (token)
    );
END;

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. answers
-- ─────────────────────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.answers', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.answers (
        id            UNIQUEIDENTIFIER NOT NULL PRIMARY KEY DEFAULT NEWID(),
        assessment_id UNIQUEIDENTIFIER NOT NULL
                          CONSTRAINT fk_answers_assessment
                          REFERENCES dbo.assessments(id) ON DELETE CASCADE,
        question_id   SMALLINT         NOT NULL
                          CONSTRAINT chk_answers_question_id
                          CHECK (question_id BETWEEN 1 AND 256),
        answer        CHAR(1)          NOT NULL
                          CONSTRAINT chk_answers_answer
                          CHECK (answer IN ('A','B','C')),
        answered_at   DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT uq_assessment_question UNIQUE (assessment_id, question_id)
    );
END;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID(N'dbo.answers')
      AND name = N'ix_answers_assessment'
)
BEGIN
    CREATE INDEX ix_answers_assessment ON dbo.answers(assessment_id);
END;

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. results
-- ─────────────────────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.results', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.results (
        id                       UNIQUEIDENTIFIER NOT NULL PRIMARY KEY DEFAULT NEWID(),
        assessment_id            UNIQUEIDENTIFIER NOT NULL
                                     CONSTRAINT fk_results_assessment
                                     REFERENCES dbo.assessments(id),
        score_sch                SMALLINT         NOT NULL,
        score_sti                SMALLINT         NOT NULL,
        score_mot                SMALLINT         NOT NULL,
        score_cdf                SMALLINT         NOT NULL,
        score_eff                SMALLINT         NOT NULL,
        score_efx                SMALLINT         NOT NULL,
        score_qnr                SMALLINT         NOT NULL,
        score_qlr                SMALLINT         NOT NULL,
        score_svi                SMALLINT         NOT NULL,
        score_par                SMALLINT         NOT NULL,
        total_questions_answered SMALLINT         NOT NULL,
        scored_at                DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT uq_results_assessment UNIQUE (assessment_id)
    );
END;

-- ─────────────────────────────────────────────────────────────────────────────
-- Seed: initial admin user (commented out — fill in values before running)
-- Password must be a bcrypt hash generated by the application.
-- ─────────────────────────────────────────────────────────────────────────────
-- INSERT INTO dbo.users (email, hashed_password, full_name, role)
-- VALUES (
--     'admin@example.com',
--     '$2b$12$<bcrypt_hash_here>',
--     'Administrator',
--     'admin'
-- );
