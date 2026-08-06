const express = require('express');
const router = express.Router();
const { createAssessment, getAssessmentResults } = require('../controllers/assessmentController');

router.post('/create', createAssessment);
router.get('/:assessmentId/results', getAssessmentResults);

module.exports = router;