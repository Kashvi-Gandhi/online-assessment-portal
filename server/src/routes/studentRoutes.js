const express = require('express');
const router = express.Router();
const { getExamQuestions, submitResponse } = require('../controllers/studentController');

router.get('/exam/:assessmentId', getExamQuestions);
router.post('/submit', submitResponse);

module.exports = router;