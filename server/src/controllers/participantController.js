const sql = require('mssql');

// SUBMIT SURVEY RESPONSES
exports.submitSurvey = async (req, res) => {
    try {
        const { assessment_id, participant_name, roll_number, participant_email, responses } = req.body;
        // responses is an array: [ { question_id: "...", selected_option: "Feedback / Rating / Option choice" }, ... ]

        if (!responses || !Array.isArray(responses) || responses.length === 0) {
            return res.status(400).json({ success: false, message: 'No responses provided' });
        }

        const pool = await sql.connect();

        // Loop through and insert each participant response
        for (const resp of responses) {
            // For multi-select, stringify array if needed
            const answerValue = typeof resp.selected_option === 'object' 
                ? JSON.stringify(resp.selected_option) 
                : String(resp.selected_option);

            await pool.request()
                .input('assessment_id', sql.UniqueIdentifier, assessment_id)
                .input('student_name', sql.VarChar(255), participant_name)
                .input('roll_number', sql.VarChar(100), roll_number)
                .input('student_email', sql.VarChar(255), participant_email || null)
                .input('question_id', sql.UniqueIdentifier, resp.question_id)
                .input('selected_option', sql.NVarChar(sql.MAX), answerValue)
                .execute('quiz.usp_SubmitStudentResponse');
        }

        return res.json({ 
            success: true, 
            message: 'Thank you! Your survey responses have been submitted successfully.' 
        });

    } catch (err) {
        console.error('Submit survey error:', err);
        return res.status(500).json({ success: false, message: 'Failed to submit survey responses' });
    }
};