const express = require('express');
const router = express.Router();
const participantController = require('../controllers/participantController');

// POST /api/participant/submit - Submit participant survey responses
router.post('/submit', participantController.submitSurvey);

module.exports = router;