-- ============================================================================
-- QuizPulse - Additional Stored Procedures for Auth & Admin Features
-- Run these in your ai_sample database to complete the system
-- These procedures adapt to your existing schema (profiles, assessments, etc.)
-- ============================================================================

USE ai_sample;
GO

-- ============================================================================
-- PREREQUISITE: Ensure these columns/tables exist
-- ============================================================================

-- 1. Add password_hash column to quiz.profiles (if not already present)
-- IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('quiz.profiles') AND name = 'password_hash')
-- BEGIN
--     ALTER TABLE quiz.profiles ADD password_hash NVARCHAR(255) NULL;
-- END
-- GO

-- 2. Add is_locked column to quiz.assessments (if not already present)
-- IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('quiz.assessments') AND name = 'is_locked')
-- BEGIN
--     ALTER TABLE quiz.assessments ADD is_locked BIT NOT NULL DEFAULT 0;
-- END
-- GO

-- ============================================================================
-- 1. LOGIN / AUTHENTICATION
-- ============================================================================

-- Login procedure — returns user profile + role if active
-- Used by: POST /api/auth/login
CREATE OR ALTER PROCEDURE quiz.usp_Login
    @login_id NVARCHAR(255)   -- This is the email (your schema uses email as login)
AS
BEGIN
    SET NOCOUNT ON;

    -- Return the user profile with role name
    -- Backend will verify password_hash with bcrypt
    SELECT 
        p.id           AS user_id,
        p.email        AS login_id,
        p.password_hash,
        r.role_name    AS role,        -- 'professor' | 'admin'
        p.is_active,
        p.full_name,
        p.email
    FROM quiz.profiles p
    INNER JOIN quiz.role_master r ON p.role_id = r.role_id
    WHERE p.email = @login_id
      AND p.is_active = 1;   -- Only return active accounts
END;
GO

-- ============================================================================
-- 2. ADMIN - PROFESSOR MANAGEMENT
-- ============================================================================

-- Register a new professor account (called by admin via Add Professor modal)
-- Used by: POST /api/admin/professors
CREATE OR ALTER PROCEDURE quiz.usp_RegisterProfessor
    @login_id       NVARCHAR(255),   -- email
    @password_hash  NVARCHAR(255),   -- bcrypt hash from backend
    @full_name      NVARCHAR(255),
    @email          NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    -- Check for duplicate email
    IF EXISTS (SELECT 1 FROM quiz.profiles WHERE email = @email)
    BEGIN
        SELECT 'DUPLICATE' AS result;
        RETURN;
    END

    DECLARE @new_user_id UNIQUEIDENTIFIER = NEWID();
    DECLARE @professor_role_id INT;

    -- Get the role_id for 'professor' from role_master
    SELECT @professor_role_id = role_id 
    FROM quiz.role_master 
    WHERE role_name = 'professor';

    -- Insert new professor profile
    INSERT INTO quiz.profiles (id, email, full_name, role_id, password_hash, is_active, created_at)
    VALUES (@new_user_id, @email, @full_name, @professor_role_id, @password_hash, 1, GETUTCDATE());

    SELECT @new_user_id AS new_user_id, 'SUCCESS' AS result;
END;
GO

-- Enhanced version of your existing usp_GetAllProfessors with assessment & attempt counts
-- Used by: GET /api/admin/professors (Admin Dashboard - Professors Tab)
CREATE OR ALTER PROCEDURE quiz.usp_GetAllProfessors
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        p.id AS user_id,
        p.email AS login_id,
        p.full_name,
        p.email,
        p.is_active,
        p.created_at,
        r.role_name,
        -- Count assessments created by this professor
        COUNT(DISTINCT a.id) AS total_assessments,
        -- Count student attempts across all their assessments
        COUNT(DISTINCT sr.id) AS total_student_attempts
    FROM quiz.profiles p
    INNER JOIN quiz.role_master r ON p.role_id = r.role_id
    LEFT JOIN quiz.assessments a ON a.professor_id = p.id
    LEFT JOIN quiz.student_responses sr ON sr.assessment_id = a.id
    WHERE r.role_name = 'professor'
    GROUP BY p.id, p.email, p.full_name, p.is_active, p.created_at, r.role_name
    ORDER BY p.created_at DESC;
END;
GO

-- Soft-ban or reactivate a professor account
-- Used by: PATCH /api/admin/professors/:userId/status
CREATE OR ALTER PROCEDURE quiz.usp_ToggleProfessorStatus
    @user_id    UNIQUEIDENTIFIER,
    @is_active  BIT               -- 1 = activate, 0 = deactivate/ban
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @professor_role_id INT;

    -- Get professor role_id
    SELECT @professor_role_id = role_id 
    FROM quiz.role_master 
    WHERE role_name = 'professor';

    -- Update only if the user is actually a professor
    UPDATE quiz.profiles
    SET is_active = @is_active
    WHERE id = @user_id
      AND role_id = @professor_role_id;

    SELECT @@ROWCOUNT AS rows_affected;
END;
GO

-- ============================================================================
-- 3. ADMIN - SYSTEM OVERVIEW
-- ============================================================================

-- Get all assessments system-wide (for admin oversight)
-- Used by: GET /api/admin/assessments (Admin Dashboard - Assessments Tab)
CREATE OR ALTER PROCEDURE quiz.usp_GetAllAssessments
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        a.id           AS assessment_id,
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
        p.full_name    AS professor_name,
        p.email        AS professor_login,
        p.is_active    AS professor_is_active,
        -- Count questions in this assessment
        COUNT(DISTINCT q.id) AS total_questions,
        -- Count student attempts
        COUNT(DISTINCT sr.id) AS total_attempts
    FROM quiz.assessments a
    INNER JOIN quiz.profiles p ON p.id = a.professor_id
    LEFT JOIN quiz.questions q ON q.assessment_id = a.id
    LEFT JOIN quiz.student_responses sr ON sr.assessment_id = a.id
    GROUP BY 
        a.id, a.title, a.subject_name, a.department, a.academic_year,
        a.duration_minutes, a.start_time, a.end_time, a.pass_marks, 
        a.status, a.is_locked, a.created_at,
        p.full_name, p.email, p.is_active
    ORDER BY a.created_at DESC;
END;
GO

-- Dashboard statistics for admin overview
-- Used by: GET /api/admin/stats (Admin Dashboard - Overview Tab)
CREATE OR ALTER PROCEDURE quiz.usp_GetSystemStats
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @professor_role_id INT;

    SELECT @professor_role_id = role_id 
    FROM quiz.role_master 
    WHERE role_name = 'professor';

    SELECT 
        (SELECT COUNT(*) 
         FROM quiz.profiles 
         WHERE role_id = @professor_role_id) AS total_professors,
        
        (SELECT COUNT(*) 
         FROM quiz.profiles 
         WHERE role_id = @professor_role_id AND is_active = 1) AS active_professors,
        
        (SELECT COUNT(*) 
         FROM quiz.assessments) AS total_assessments,
        
        (SELECT COUNT(*) 
         FROM quiz.assessments 
         WHERE status = 'Published') AS published_assessments,
        
        -- Count unique student attempts (distinct by roll_number + assessment_id)
        (SELECT COUNT(DISTINCT CONCAT(roll_number, '|', assessment_id))
         FROM quiz.student_responses) AS total_student_attempts,
        
        (SELECT COUNT(*) 
         FROM quiz.questions) AS total_questions;
END;
GO

-- ============================================================================
-- 4. PROFESSOR - DASHBOARD
-- ============================================================================

-- Get all assessments for a specific professor (for their dashboard)
-- Used by: GET /api/professor/:professorId/assessments
CREATE OR ALTER PROCEDURE quiz.usp_GetAssessmentsByProfessor
    @professor_id UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        a.id           AS assessment_id,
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
        -- Count questions in this assessment
        COUNT(DISTINCT q.id) AS total_questions,
        -- Count distinct students who attempted this assessment
        COUNT(DISTINCT sr.roll_number) AS total_attempts
    FROM quiz.assessments a
    LEFT JOIN quiz.questions q ON q.assessment_id = a.id
    LEFT JOIN quiz.student_responses sr ON sr.assessment_id = a.id
    WHERE a.professor_id = @professor_id
    GROUP BY 
        a.id, a.title, a.description, a.subject_name, a.department,
        a.academic_year, a.duration_minutes, a.start_time, a.end_time,
        a.pass_marks, a.negative_marking, a.status, a.is_locked, a.created_at
    ORDER BY a.created_at DESC;
END;
GO

-- ============================================================================
-- 5. ASSESSMENT LOCKING (prevents post-attempt changes)
-- ============================================================================

-- Lock an assessment after the first student submission
-- Used by: POST /api/student/submit (called after every submission)
CREATE OR ALTER PROCEDURE quiz.usp_LockAssessment
    @assessment_id UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    -- Idempotent: only locks if not already locked
    UPDATE quiz.assessments
    SET is_locked = 1
    WHERE id = @assessment_id
      AND is_locked = 0;

    SELECT @@ROWCOUNT AS rows_affected;
END;
GO

-- Check if an assessment is locked or has any student attempts
-- Used by: POST /api/question/add (guard before allowing question addition)
CREATE OR ALTER PROCEDURE quiz.usp_CheckAssessmentLocked
    @assessment_id UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        a.is_locked,
        COUNT(DISTINCT sr.roll_number) AS attempt_count
    FROM quiz.assessments a
    LEFT JOIN quiz.student_responses sr ON sr.assessment_id = a.id
    WHERE a.id = @assessment_id
    GROUP BY a.is_locked;
END;
GO

-- ============================================================================
-- SUMMARY OF CHANGES NEEDED TO YOUR SCHEMA
-- ============================================================================

/*
1. ADD COLUMN TO quiz.profiles:
   ALTER TABLE quiz.profiles ADD password_hash NVARCHAR(255) NULL;

2. ADD COLUMN TO quiz.assessments:
   ALTER TABLE quiz.assessments ADD is_locked BIT NOT NULL DEFAULT 0;

3. SEED AN ADMIN ACCOUNT:
   First, generate a bcrypt hash for your password:
   
   Run this in Node.js:
   node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('admin123', 12).then(console.log);"
   
   Copy the hash output and run:
   
   DECLARE @admin_role_id INT;
   SELECT @admin_role_id = role_id FROM quiz.role_master WHERE role_name = 'admin';
   
   INSERT INTO quiz.profiles (id, email, full_name, role_id, password_hash, is_active, created_at)
   VALUES (
       NEWID(),
       'admin@quizpulse.com',
       'System Administrator',
       @admin_role_id,
       '$2a$12$PASTE_YOUR_HASH_HERE',
       1,
       GETUTCDATE()
   );
*/

-- ============================================================================
-- ALL PROCEDURES NOW COMPLETE
-- ============================================================================
PRINT '✅ All stored procedures created successfully!';
PRINT 'Next steps:';
PRINT '1. Add password_hash column to quiz.profiles';
PRINT '2. Add is_locked column to quiz.assessments';
PRINT '3. Create the first admin account using the seed script above';
GO
