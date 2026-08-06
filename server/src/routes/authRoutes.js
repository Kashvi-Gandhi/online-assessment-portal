const express = require('express');
const router = express.Router();
const { login } = require('../controllers/authController');

// POST /api/auth/login — unified login for professors and admins
router.post('/login', login);

module.exports = router;
