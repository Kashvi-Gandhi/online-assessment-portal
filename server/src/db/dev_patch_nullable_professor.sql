-- ============================================================================
-- DEV MODE PATCH — Run this once in ai_sample to allow null professor_id
-- This lets you test assessment creation without a real profile in the DB.
-- Revert before going to production.
-- ============================================================================

USE ai_sample;
GO

-- 1. Drop the existing FK constraint on assessments.professor_id
ALTER TABLE quiz.assessments
DROP CONSTRAINT FK_assessments_professor;
GO

-- 2. Make professor_id nullable (allows NULL in dev mode)
ALTER TABLE quiz.assessments
ALTER COLUMN professor_id UNIQUEIDENTIFIER NULL;
GO

-- 3. Drop FK on question_banks.professor_id too (same issue when creating banks)
ALTER TABLE quiz.question_banks
DROP CONSTRAINT FK_qb_professor;
GO

ALTER TABLE quiz.question_banks
ALTER COLUMN professor_id UNIQUEIDENTIFIER NULL;
GO

PRINT '✅ Dev patch applied: professor_id is now nullable on assessments and question_banks';
PRINT 'Remember to revert this before deploying to production.';
GO
