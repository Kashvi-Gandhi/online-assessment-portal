const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

// GET /api/analytics/survey/:assessmentId - Get aggregated responses & feedback
router.get('/survey/:assessmentId', analyticsController.getSurveyResults);

module.exports = router;