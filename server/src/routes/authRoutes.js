const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Debug check (optional)
if (!authController.login || !authController.registerProfessor) {
    console.error('❌ Auth controller functions missing!', authController);
}

// POST /api/auth/login
router.post('/login', authController.login);

// POST /api/auth/register-professor
router.post('/register-professor', authController.registerProfessor);

module.exports = router;