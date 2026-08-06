const express = require('express');
const router  = express.Router();
const { verifyToken, requireRole }    = require('../middleware/authMiddleware');
const { getAssessmentsByProfessor, getQuestionBanksByProfessor } = require('../controllers/professorController');

// All professor routes pass through verifyToken + requireRole
// (both are bypassed when DEV_BYPASS_AUTH = true in authMiddleware)
router.use(verifyToken, requireRole('professor'));

// GET /api/professor/:professorId/assessments
router.get('/:professorId/assessments', getAssessmentsByProfessor);

// GET /api/professor/:professorId/banks
router.get('/:professorId/banks', getQuestionBanksByProfessor);

module.exports = router;
