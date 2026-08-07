const sql = require('mssql');

// GET SURVEY RESULTS & FEEDBACK
exports.getSurveyResults = async (req, res) => {
    try {
        const { assessmentId } = req.params;

        const pool = await sql.connect();
        
        // Fetch raw participant submissions
        const result = await pool.request()
            .input('assessment_id', sql.UniqueIdentifier, assessmentId)
            .query(`
                SELECT 
                    sr.roll_number AS participant_id,
                    sr.student_name AS participant_name,
                    sr.student_email AS participant_email,
                    q.question_text,
                    q.question_type,
                    sr.selected_option AS response_value,
                    sr.submitted_at
                FROM quiz.student_responses sr
                INNER JOIN quiz.questions q ON q.id = sr.question_id
                WHERE sr.assessment_id = @assessment_id
                ORDER BY sr.submitted_at DESC
            `);

        return res.json({ 
            success: true, 
            total_responses: result.recordset.length,
            responses: result.recordset 
        });

    } catch (err) {
        console.error('Analytics error:', err);
        return res.status(500).json({ success: false, message: 'Failed to load survey analytics' });
    }
};