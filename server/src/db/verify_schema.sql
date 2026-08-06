-- ============================================================================
-- QuizPulse - Pre-Installation Verification Script
-- Run this BEFORE running additional_procedures.sql to verify your schema
-- ============================================================================

USE ai_sample;
GO

PRINT '========================================';
PRINT 'QuizPulse - Schema Verification';
PRINT '========================================';
PRINT '';

-- Check 1: Required tables exist
PRINT '✓ Checking required tables...';
IF OBJECT_ID('quiz.profiles', 'U') IS NOT NULL
    PRINT '  ✅ quiz.profiles exists'
ELSE
    PRINT '  ❌ quiz.profiles NOT FOUND';

IF OBJECT_ID('quiz.role_master', 'U') IS NOT NULL
    PRINT '  ✅ quiz.role_master exists'
ELSE
    PRINT '  ❌ quiz.role_master NOT FOUND';

IF OBJECT_ID('quiz.assessments', 'U') IS NOT NULL
    PRINT '  ✅ quiz.assessments exists'
ELSE
    PRINT '  ❌ quiz.assessments NOT FOUND';

IF OBJECT_ID('quiz.questions', 'U') IS NOT NULL
    PRINT '  ✅ quiz.questions exists'
ELSE
    PRINT '  ❌ quiz.questions NOT FOUND';

IF OBJECT_ID('quiz.student_responses', 'U') IS NOT NULL
    PRINT '  ✅ quiz.student_responses exists'
ELSE
    PRINT '  ❌ quiz.student_responses NOT FOUND';

PRINT '';

-- Check 2: Required columns in profiles
PRINT '✓ Checking quiz.profiles columns...';
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('quiz.profiles') AND name = 'id')
    PRINT '  ✅ id column exists'
ELSE
    PRINT '  ❌ id column NOT FOUND';

IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('quiz.profiles') AND name = 'email')
    PRINT '  ✅ email column exists'
ELSE
    PRINT '  ❌ email column NOT FOUND';

IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('quiz.profiles') AND name = 'is_active')
    PRINT '  ✅ is_active column exists'
ELSE
    PRINT '  ❌ is_active column NOT FOUND';

IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('quiz.profiles') AND name = 'password_hash')
    PRINT '  ✅ password_hash column exists'
ELSE
    PRINT '  ⚠️  password_hash column NOT FOUND — will need to add it';

PRINT '';

-- Check 3: Required columns in assessments
PRINT '✓ Checking quiz.assessments columns...';
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('quiz.assessments') AND name = 'id')
    PRINT '  ✅ id column exists'
ELSE
    PRINT '  ❌ id column NOT FOUND';

IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('quiz.assessments') AND name = 'is_locked')
    PRINT '  ✅ is_locked column exists'
ELSE
    PRINT '  ⚠️  is_locked column NOT FOUND — will need to add it';

PRINT '';

-- Check 4: role_master data
PRINT '✓ Checking role_master data...';
IF EXISTS (SELECT 1 FROM quiz.role_master WHERE role_name = 'professor')
    PRINT '  ✅ "professor" role exists'
ELSE
    PRINT '  ❌ "professor" role NOT FOUND — you will need to add it';

IF EXISTS (SELECT 1 FROM quiz.role_master WHERE role_name = 'admin')
    PRINT '  ✅ "admin" role exists'
ELSE
    PRINT '  ❌ "admin" role NOT FOUND — you will need to add it';

PRINT '';

-- Check 5: Existing stored procedures
PRINT '✓ Checking your existing stored procedures...';
IF OBJECT_ID('quiz.usp_GetExamQuestionsForStudent', 'P') IS NOT NULL
    PRINT '  ✅ usp_GetExamQuestionsForStudent exists'
ELSE
    PRINT '  ❌ usp_GetExamQuestionsForStudent NOT FOUND';

IF OBJECT_ID('quiz.usp_SubmitStudentResponse', 'P') IS NOT NULL
    PRINT '  ✅ usp_SubmitStudentResponse exists'
ELSE
    PRINT '  ❌ usp_SubmitStudentResponse NOT FOUND';

IF OBJECT_ID('quiz.usp_AddQuestion', 'P') IS NOT NULL
    PRINT '  ✅ usp_AddQuestion exists'
ELSE
    PRINT '  ❌ usp_AddQuestion NOT FOUND';

IF OBJECT_ID('quiz.usp_CreateAssessment', 'P') IS NOT NULL
    PRINT '  ✅ usp_CreateAssessment exists'
ELSE
    PRINT '  ❌ usp_CreateAssessment NOT FOUND';

IF OBJECT_ID('quiz.usp_GetAssessmentResults', 'P') IS NOT NULL
    PRINT '  ✅ usp_GetAssessmentResults exists'
ELSE
    PRINT '  ❌ usp_GetAssessmentResults NOT FOUND';

PRINT '';

-- Check 6: Missing procedures (will be added by additional_procedures.sql)
PRINT '✓ Checking procedures that will be added...';
IF OBJECT_ID('quiz.usp_Login', 'P') IS NOT NULL
    PRINT '  ⚠️  usp_Login already exists — will be replaced'
ELSE
    PRINT '  ⏳ usp_Login will be created';

IF OBJECT_ID('quiz.usp_RegisterProfessor', 'P') IS NOT NULL
    PRINT '  ⚠️  usp_RegisterProfessor already exists — will be replaced'
ELSE
    PRINT '  ⏳ usp_RegisterProfessor will be created';

IF OBJECT_ID('quiz.usp_GetAssessmentsByProfessor', 'P') IS NOT NULL
    PRINT '  ⚠️  usp_GetAssessmentsByProfessor already exists — will be replaced'
ELSE
    PRINT '  ⏳ usp_GetAssessmentsByProfessor will be created';

PRINT '';
PRINT '========================================';
PRINT 'Verification Complete!';
PRINT '========================================';
PRINT '';
PRINT 'Next steps:';
PRINT '1. If password_hash column is missing, run:';
PRINT '   ALTER TABLE quiz.profiles ADD password_hash NVARCHAR(255) NULL;';
PRINT '';
PRINT '2. If is_locked column is missing, run:';
PRINT '   ALTER TABLE quiz.assessments ADD is_locked BIT NOT NULL DEFAULT 0;';
PRINT '';
PRINT '3. If role_master is missing "professor" or "admin", run:';
PRINT '   INSERT INTO quiz.role_master (role_id, role_name) VALUES (1, ''admin'');';
PRINT '   INSERT INTO quiz.role_master (role_id, role_name) VALUES (2, ''professor'');';
PRINT '';
PRINT '4. Then run additional_procedures.sql';
GO
