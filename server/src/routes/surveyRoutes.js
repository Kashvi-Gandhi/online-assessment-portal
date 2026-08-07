const express = require('express');
const router = express.Router();
const surveyController = require('../controllers/surveyController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// POST /api/survey/create - Create new survey
router.post('/create', verifyToken, requireRole('professor'), surveyController.createSurvey);

// GET /api/survey/all - List all surveys
// If you have a list procedure/query in surveyController, hook it here
router.get('/all', async (req, res) => {
    try {
        const sql = require('mssql');
        const pool = await sql.connect();
        const result = await pool.request().query('SELECT * FROM quiz.assessments ORDER BY created_at DESC');
        res.json({ success: true, surveys: result.recordset });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to fetch surveys' });
    }
});

module.exports = router;