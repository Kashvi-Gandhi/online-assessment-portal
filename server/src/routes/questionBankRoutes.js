const express = require('express');
const router  = express.Router();
const { createQuestionBank } = require('../controllers/questionBankController');

// POST /api/question-bank/create
router.post('/create', createQuestionBank);

module.exports = router;
