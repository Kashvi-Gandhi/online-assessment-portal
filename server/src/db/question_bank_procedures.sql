-- ============================================================================
-- Question Bank Stored Procedures
-- Run in ai_sample database
-- ============================================================================

USE ai_sample;
GO

-- Get all question banks (used in dev mode / admin view)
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
        p.full_name     AS professor_name,
        COUNT(q.id)     AS total_questions
    FROM quiz.question_banks qb
    LEFT JOIN quiz.profiles p   ON p.id   = qb.professor_id
    LEFT JOIN quiz.questions q  ON q.bank_id = qb.id
    GROUP BY qb.id, qb.title, qb.subject_name, qb.department,
             qb.academic_year, qb.description, qb.professor_id,
             qb.created_at, p.full_name
    ORDER BY qb.created_at DESC;
END;
GO

-- Get question banks for a specific professor
CREATE OR ALTER PROCEDURE quiz.usp_GetQuestionBanksByProfessor
    @professor_id UNIQUEIDENTIFIER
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
        COUNT(q.id)     AS total_questions
    FROM quiz.question_banks qb
    LEFT JOIN quiz.questions q ON q.bank_id = qb.id
    WHERE qb.professor_id = @professor_id
    GROUP BY qb.id, qb.title, qb.subject_name, qb.department,
             qb.academic_year, qb.description, qb.professor_id, qb.created_at
    ORDER BY qb.created_at DESC;
END;
GO

PRINT '✅ Question bank procedures created.';
GO
