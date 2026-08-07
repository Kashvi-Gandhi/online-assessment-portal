const { sql, poolPromise } = require('../../config/db');

// 1. CREATE SURVEY
exports.createSurvey = async (req, res) => {
    try {
        const { 
            professor_id, title, description, subject_name, 
            department, academic_year, duration_minutes, 
            start_time, end_time, status 
        } = req.body;

        const pool = await poolPromise;
        const resolvedProfessorId = professor_id || req.user?.user_id || null;
        const result = await pool.request()
            .input('professor_id', sql.UniqueIdentifier, resolvedProfessorId)
            .input('title', sql.VarChar(255), title)
            .input('description', sql.NVarChar(sql.MAX), description || '')
            .input('subject_name', sql.VarChar(100), subject_name)
            .input('department', sql.VarChar(100), department)
            .input('academic_year', sql.VarChar(50), academic_year)
            .input('duration_minutes', sql.Int, duration_minutes || 30)
            .input('start_time', sql.DateTime2, start_time)
            .input('end_time', sql.DateTime2, end_time)
            .input('status', sql.VarChar(20), status || 'published')
            .execute('quiz.usp_CreateAssessment');

        const createdId = result.recordset?.[0]?.assessment_id || result.recordset?.[0]?.new_assessment_id;
        return res.json({ 
            success: true, 
            assessment_id: createdId,
            survey_id: createdId,
        });

    } catch (err) {
        console.error('Create survey error:', err);
        return res.status(500).json({ success: false, message: 'Failed to create survey' });
    }
};

// 2. ADD QUESTION TO SURVEY
exports.addQuestion = async (req, res) => {
    try {
        const { 
            assessment_id, bank_id, question_text, question_type, 
            topic, difficulty, is_required, option_a, option_b, option_c, option_d 
        } = req.body;

        const pool = await sql.connect();
        const result = await pool.request()
            .input('assessment_id', sql.UniqueIdentifier, assessment_id)
            .input('bank_id', sql.UniqueIdentifier, bank_id || null)
            .input('question_text', sql.NVarChar(sql.MAX), question_text)
            .input('question_type', sql.VarChar(20), question_type) // 'mcq_single', 'mcq_multiple', 'rating', 'text_open', 'number'
            .input('topic', sql.VarChar(100), topic || 'General')
            .input('difficulty', sql.VarChar(20), difficulty || 'medium')
            .input('is_required', sql.Bit, is_required !== undefined ? is_required : 1)
            .input('option_a', sql.NVarChar(sql.MAX), option_a || null)
            .input('option_b', sql.NVarChar(sql.MAX), option_b || null)
            .input('option_c', sql.NVarChar(sql.MAX), option_c || null)
            .input('option_d', sql.NVarChar(sql.MAX), option_d || null)
            .execute('quiz.usp_AddQuestion');

        return res.json({ 
            success: true, 
            question_id: result.recordset[0].question_id 
        });

    } catch (err) {
        console.error('Add question error:', err);
        return res.status(500).json({ success: false, message: 'Failed to add question' });
    }
};