const express = require('express');
const router = express.Router();
const { addQuestion } = require('../controllers/questionController');

router.post('/add', addQuestion);

module.exports = router;