const express = require('express');
const router  = express.Router();
const { createQuestionBank } = require('../controllers/questionBankController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// POST /api/question-bank/create
router.post('/create', verifyToken, requireRole('professor'), createQuestionBank);

module.exports = router;
