-- ============================================================================
-- DEV_SETUP.sql — Run this ONE file in SSMS to make everything work in dev mode
-- Database: ai_sample
-- ============================================================================

USE ai_sample;
GO

-- ────────────────────────────────────────────────────────────────────────────
-- STEP 1: Make professor_id nullable on assessments and question_banks
--         so dev mode can insert rows without a real profile UUID
-- ────────────────────────────────────────────────────────────────────────────

-- Drop FK on assessments if it exists
IF EXISTS (
    SELECT 1 FROM sys.foreign_keys
    WHERE name = 'FK_assessments_professor'
      AND parent_object_id = OBJECT_ID('quiz.assessments')
)
    ALTER TABLE quiz.assessments DROP CONSTRAINT FK_assessments_professor;
GO

ALTER TABLE quiz.assessments
ALTER COLUMN professor_id UNIQUEIDENTIFIER NULL;
GO

-- Drop FK on question_banks if it exists
IF EXISTS (
    SELECT 1 FROM sys.foreign_keys
    WHERE name = 'FK_qb_professor'
      AND parent_object_id = OBJECT_ID('quiz.question_banks')
)
    ALTER TABLE quiz.question_banks DROP CONSTRAINT FK_qb_professor;
GO

ALTER TABLE quiz.question_banks
ALTER COLUMN professor_id UNIQUEIDENTIFIER NULL;
GO

PRINT '✅ Step 1 done: professor_id is nullable on assessments + question_banks';
GO

-- ────────────────────────────────────────────────────────────────────────────
-- STEP 2: Fix usp_GetAllAssessments to use LEFT JOIN on profiles
--         so assessments with NULL professor_id are still returned
-- ────────────────────────────────────────────────────────────────────────────
CREATE OR ALTER PROCEDURE quiz.usp_GetAllAssessments
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        a.id            AS assessment_id,
        a.title,
        a.subject_name,
        a.department,
        a.academic_year,
        a.duration_minutes,
        a.start_time,
        a.end_time,
        a.pass_marks,
        a.negative_marking,
        a.status,
        a.is_locked,
        a.created_at,
        -- professor may be NULL in dev mode
        ISNULL(p.full_name, 'Dev / No Professor') AS professor_name,
        ISNULL(p.email,     'N/A')                AS professor_login,
        ISNULL(p.is_active, 1)                    AS professor_is_active,
        COUNT(DISTINCT q.id)  AS total_questions,
        COUNT(DISTINCT sr.id) AS total_attempts
    FROM quiz.assessments a
    LEFT JOIN quiz.profiles p          ON p.id            = a.professor_id
    LEFT JOIN quiz.questions q         ON q.assessment_id = a.id
    LEFT JOIN quiz.student_responses sr ON sr.assessment_id = a.id
    GROUP BY
        a.id, a.title, a.subject_name, a.department, a.academic_year,
        a.duration_minutes, a.start_time, a.end_time, a.pass_marks,
        a.negative_marking, a.status, a.is_locked, a.created_at,
        p.full_name, p.email, p.is_active
    ORDER BY a.created_at DESC;
END;
GO

PRINT '✅ Step 2 done: usp_GetAllAssessments updated with LEFT JOIN';
GO

-- ────────────────────────────────────────────────────────────────────────────
-- STEP 3: Fix usp_GetAllQuestionBanks with LEFT JOIN for same reason
-- ────────────────────────────────────────────────────────────────────────────
CREATE OR ALTER PROCEDURE quiz.usp_GetAllQuestionBanks
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        qb.id           AS bank_id,
        qb.title,
        qb.subject_name,
        qb.department,
        qb.academic_year,
        qb.description,
        qb.professor_id,
        qb.created_at,
        ISNULL(p.full_name, 'Dev / No Professor') AS professor_name,
        COUNT(q.id) AS total_questions
    FROM quiz.question_banks qb
    LEFT JOIN quiz.profiles p  ON p.id       = qb.professor_id
    LEFT JOIN quiz.questions q ON q.bank_id  = qb.id
    GROUP BY
        qb.id, qb.title, qb.subject_name, qb.department,
        qb.academic_year, qb.description, qb.professor_id,
        qb.created_at, p.full_name
    ORDER BY qb.created_at DESC;
END;
GO

PRINT '✅ Step 3 done: usp_GetAllQuestionBanks updated with LEFT JOIN';
GO

-- ────────────────────────────────────────────────────────────────────────────
-- STEP 4: Ensure usp_CreateAssessment accepts NULL professor_id
--         (your original SP had it as required — this makes it optional)
-- ────────────────────────────────────────────────────────────────────────────
CREATE OR ALTER PROCEDURE quiz.usp_CreateAssessment
    @professor_id    UNIQUEIDENTIFIER = NULL,  -- nullable for dev mode
    @title           VARCHAR(200),
    @description     NVARCHAR(MAX)    = NULL,
    @subject_name    VARCHAR(100),
    @department      VARCHAR(100),
    @academic_year   VARCHAR(20),
    @duration_minutes INT,
    @start_time      DATETIME2        = NULL,
    @end_time        DATETIME2        = NULL,
    @pass_marks      DECIMAL(18,2)    = 0,
    @negative_marking DECIMAL(18,2)   = 0,
    @status          VARCHAR(50)      = 'draft'
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @new_assessment_id UNIQUEIDENTIFIER = NEWID();

    INSERT INTO quiz.assessments (
        id, professor_id, title, description, subject_name, department,
        academic_year, duration_minutes, start_time, end_time,
        pass_marks, negative_marking, status
    )
    VALUES (
        @new_assessment_id, @professor_id, @title, @description,
        @subject_name, @department, @academic_year, @duration_minutes,
        @start_time, @end_time, @pass_marks, @negative_marking, @status
    );

    SELECT @new_assessment_id AS new_assessment_id;
END;
GO

PRINT '✅ Step 4 done: usp_CreateAssessment accepts NULL professor_id';
GO

-- ────────────────────────────────────────────────────────────────────────────
-- STEP 5: Ensure usp_CreateQuestionBank accepts NULL professor_id
-- ────────────────────────────────────────────────────────────────────────────
CREATE OR ALTER PROCEDURE quiz.usp_CreateQuestionBank
    @professor_id  UNIQUEIDENTIFIER = NULL,  -- nullable for dev mode
    @title         VARCHAR(200),
    @subject_name  VARCHAR(100),
    @department    VARCHAR(100),
    @academic_year VARCHAR(20),
    @description   NVARCHAR(MAX)    = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @new_bank_id UNIQUEIDENTIFIER = NEWID();

    INSERT INTO quiz.question_banks (
        id, professor_id, title, subject_name, department, academic_year, description
    )
    VALUES (
        @new_bank_id, @professor_id, @title, @subject_name,
        @department, @academic_year, @description
    );

    SELECT @new_bank_id AS new_bank_id;
END;
GO

PRINT '✅ Step 5 done: usp_CreateQuestionBank accepts NULL professor_id';
GO

-- ────────────────────────────────────────────────────────────────────────────
-- DONE
-- ────────────────────────────────────────────────────────────────────────────
PRINT '=================================================';
PRINT '✅ DEV SETUP COMPLETE — both features should work';
PRINT '=================================================';
GO
