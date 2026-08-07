const express = require('express');
const router = express.Router();
const surveyController = require('../controllers/surveyController');

// POST /api/question/add - Add question (MCQ, Text, Rating, Number)
router.post('/add', surveyController.addQuestion);

// GET /api/question/survey/:surveyId - Get questions for a specific survey
router.get('/survey/:surveyId', async (req, res) => {
    try {
        const sql = require('mssql');
        const pool = await sql.connect();
        const result = await pool.request()
            .input('assessment_id', sql.UniqueIdentifier, req.params.surveyId)
            .query('SELECT * FROM quiz.questions WHERE assessment_id = @assessment_id ORDER BY created_at ASC');
            
        res.json({ success: true, questions: result.recordset });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to fetch questions' });
    }
});

module.exports = router;