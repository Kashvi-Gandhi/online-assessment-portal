-- =============================================================================
-- Online Assessment Platform - Auth & Admin Stored Procedures
-- Run these in your Azure SQL database (ai_sample)
-- All procedures use the [quiz] schema to match existing conventions
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. usp_Login
--    Called by POST /api/auth/login
--    Returns user record + role so backend can issue a JWT
--    Supports both 'professor' and 'admin' roles
--    Returns nothing (empty recordset) if credentials are invalid or user is banned
-- -----------------------------------------------------------------------------
CREATE OR ALTER PROCEDURE quiz.usp_Login
    @login_id   NVARCHAR(255),   -- professor_id (email or username)
    @password   NVARCHAR(255)    -- plain text; backend compares against stored hash
AS
BEGIN
    SET NOCOUNT ON;

    -- Return the matching active user row; backend validates the hash
    SELECT
        u.user_id,
        u.login_id,
        u.password_hash,
        u.role,           -- 'professor' | 'admin'
        u.is_active,
        u.full_name,
        u.email
    FROM quiz.Users u
    WHERE u.login_id = @login_id
      AND u.is_active = 1;  -- banned / deactivated accounts return nothing
END;
GO

-- -----------------------------------------------------------------------------
-- 2. usp_RegisterProfessor
--    Called by admin when adding a new professor account
--    Stores a bcrypt-hashed password supplied by the backend
-- -----------------------------------------------------------------------------
CREATE OR ALTER PROCEDURE quiz.usp_RegisterProfessor
    @login_id       NVARCHAR(255),
    @password_hash  NVARCHAR(255),
    @full_name      NVARCHAR(255),
    @email          NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    -- Prevent duplicate login IDs
    IF EXISTS (SELECT 1 FROM quiz.Users WHERE login_id = @login_id)
    BEGIN
        SELECT 'DUPLICATE' AS result;
        RETURN;
    END

    DECLARE @new_user_id UNIQUEIDENTIFIER = NEWID();

    INSERT INTO quiz.Users (user_id, login_id, password_hash, role, full_name, email, is_active, created_at)
    VALUES (@new_user_id, @login_id, @password_hash, 'professor', @full_name, @email, 1, GETUTCDATE());

    SELECT @new_user_id AS new_user_id, 'SUCCESS' AS result;
END;
GO

-- -----------------------------------------------------------------------------
-- 3. usp_GetAllProfessors
--    Admin: list all professor accounts with activity stats
-- -----------------------------------------------------------------------------
CREATE OR ALTER PROCEDURE quiz.usp_GetAllProfessors
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        u.user_id,
        u.login_id,
        u.full_name,
        u.email,
        u.is_active,
        u.created_at,
        COUNT(DISTINCT a.assessment_id)   AS total_assessments,
        COUNT(DISTINCT sr.response_id)    AS total_student_attempts
    FROM quiz.Users u
    LEFT JOIN quiz.Assessments a
        ON a.professor_id = u.user_id
    LEFT JOIN quiz.StudentResponses sr
        ON sr.assessment_id = a.assessment_id
    WHERE u.role = 'professor'
    GROUP BY u.user_id, u.login_id, u.full_name, u.email, u.is_active, u.created_at
    ORDER BY u.created_at DESC;
END;
GO

-- -----------------------------------------------------------------------------
-- 4. usp_ToggleProfessorStatus
--    Admin: soft-ban or reactivate a professor by flipping is_active
--    Does NOT touch assessments or student data
-- -----------------------------------------------------------------------------
CREATE OR ALTER PROCEDURE quiz.usp_ToggleProfessorStatus
    @user_id    UNIQUEIDENTIFIER,
    @is_active  BIT               -- 1 = activate, 0 = deactivate/ban
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE quiz.Users
    SET is_active = @is_active
    WHERE user_id = @user_id
      AND role    = 'professor';  -- safety: never deactivate an admin this way

    SELECT @@ROWCOUNT AS rows_affected;
END;
GO

-- -----------------------------------------------------------------------------
-- 5. usp_GetAllAssessments
--    Admin: all assessments system-wide with professor info and attempt counts
-- -----------------------------------------------------------------------------
CREATE OR ALTER PROCEDURE quiz.usp_GetAllAssessments
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        a.assessment_id,
        a.title,
        a.subject_name,
        a.department,
        a.academic_year,
        a.duration_minutes,
        a.start_time,
        a.end_time,
        a.pass_marks,
        a.status,
        a.is_locked,
        a.created_at,
        u.full_name      AS professor_name,
        u.login_id       AS professor_login,
        u.is_active      AS professor_is_active,
        COUNT(DISTINCT q.question_id)    AS total_questions,
        COUNT(DISTINCT sr.response_id)   AS total_attempts
    FROM quiz.Assessments a
    JOIN  quiz.Users u         ON u.user_id       = a.professor_id
    LEFT JOIN quiz.Questions q ON q.assessment_id = a.assessment_id
    LEFT JOIN quiz.StudentResponses sr ON sr.assessment_id = a.assessment_id
    GROUP BY
        a.assessment_id, a.title, a.subject_name, a.department, a.academic_year,
        a.duration_minutes, a.start_time, a.end_time, a.pass_marks, a.status,
        a.is_locked, a.created_at,
        u.full_name, u.login_id, u.is_active
    ORDER BY a.created_at DESC;
END;
GO

-- -----------------------------------------------------------------------------
-- 6. usp_GetSystemStats
--    Admin dashboard summary numbers
-- -----------------------------------------------------------------------------
CREATE OR ALTER PROCEDURE quiz.usp_GetSystemStats
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        (SELECT COUNT(*) FROM quiz.Users          WHERE role = 'professor')             AS total_professors,
        (SELECT COUNT(*) FROM quiz.Users          WHERE role = 'professor' AND is_active = 1) AS active_professors,
        (SELECT COUNT(*) FROM quiz.Assessments)                                          AS total_assessments,
        (SELECT COUNT(*) FROM quiz.Assessments    WHERE status = 'published')            AS published_assessments,
        (SELECT COUNT(DISTINCT CONCAT(roll_number, '|', assessment_id))
         FROM quiz.StudentResponses)                                                     AS total_student_attempts,
        (SELECT COUNT(*) FROM quiz.Questions)                                            AS total_questions;
END;
GO

-- -----------------------------------------------------------------------------
-- 7. usp_GetAssessmentsByProfessor
--    Professor dashboard: fetch only assessments belonging to this professor
--    Includes attempt count per assessment
-- -----------------------------------------------------------------------------
CREATE OR ALTER PROCEDURE quiz.usp_GetAssessmentsByProfessor
    @professor_id   UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        a.assessment_id,
        a.title,
        a.description,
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
        COUNT(DISTINCT q.question_id)    AS total_questions,
        -- Count distinct students who have attempted this assessment
        COUNT(DISTINCT sr.roll_number)   AS total_attempts
    FROM quiz.Assessments a
    LEFT JOIN quiz.Questions q
        ON q.assessment_id = a.assessment_id
    LEFT JOIN quiz.StudentResponses sr
        ON sr.assessment_id = a.assessment_id
    WHERE a.professor_id = @professor_id
    GROUP BY
        a.assessment_id, a.title, a.description, a.subject_name, a.department,
        a.academic_year, a.duration_minutes, a.start_time, a.end_time,
        a.pass_marks, a.negative_marking, a.status, a.is_locked, a.created_at
    ORDER BY a.created_at DESC;
END;
GO

-- -----------------------------------------------------------------------------
-- 8. usp_LockAssessment
--    Called automatically when a student submits an attempt for the first time
--    OR manually by admin. Sets is_locked = 1 on the assessment row.
--    Once locked, addQuestion and updateAssessment controllers will reject changes.
-- -----------------------------------------------------------------------------
CREATE OR ALTER PROCEDURE quiz.usp_LockAssessment
    @assessment_id  UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE quiz.Assessments
    SET is_locked = 1
    WHERE assessment_id = @assessment_id
      AND is_locked = 0;   -- idempotent: no-op if already locked

    SELECT @@ROWCOUNT AS rows_affected;
END;
GO

-- -----------------------------------------------------------------------------
-- 9. usp_CheckAssessmentLocked
--    Helper: returns 1 if assessment has any student attempts (and should be locked)
--    Used by addQuestion and updateAssessment guards
-- -----------------------------------------------------------------------------
CREATE OR ALTER PROCEDURE quiz.usp_CheckAssessmentLocked
    @assessment_id  UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        a.is_locked,
        COUNT(DISTINCT sr.roll_number) AS attempt_count
    FROM quiz.Assessments a
    LEFT JOIN quiz.StudentResponses sr ON sr.assessment_id = a.assessment_id
    WHERE a.assessment_id = @assessment_id
    GROUP BY a.is_locked;
END;
GO

-- =============================================================================
-- PREREQUISITE TABLE: quiz.Users
-- If this table does not exist yet, create it with the statement below.
-- If it already exists with a different schema, adapt the column names above.
-- =============================================================================
/*
CREATE TABLE quiz.Users (
    user_id         UNIQUEIDENTIFIER    NOT NULL DEFAULT NEWID() PRIMARY KEY,
    login_id        NVARCHAR(255)       NOT NULL UNIQUE,   -- username or email used to log in
    password_hash   NVARCHAR(255)       NOT NULL,
    role            NVARCHAR(20)        NOT NULL CHECK (role IN ('professor', 'admin')),
    full_name       NVARCHAR(255)       NULL,
    email           NVARCHAR(255)       NULL,
    is_active       BIT                 NOT NULL DEFAULT 1,
    created_at      DATETIME2           NOT NULL DEFAULT GETUTCDATE()
);
*/

-- =============================================================================
-- PREREQUISITE COLUMN: quiz.Assessments.is_locked
-- If this column does not exist yet, add it:
-- =============================================================================
/*
ALTER TABLE quiz.Assessments
ADD is_locked BIT NOT NULL DEFAULT 0;
*/

-- =============================================================================
-- SEED: Create the first admin account
-- Replace 'admin' and '$2a$12$...' with a real bcrypt hash of your chosen password.
-- Generate the hash with: node -e "const b=require('bcryptjs'); b.hash('yourpassword',12).then(console.log)"
-- =============================================================================
/*
INSERT INTO quiz.Users (user_id, login_id, password_hash, role, full_name, email, is_active)
VALUES (
    NEWID(),
    'admin',
    '$2a$12$REPLACE_WITH_REAL_BCRYPT_HASH',
    'admin',
    'System Administrator',
    'admin@quizpulse.com',
    1
);
*/
