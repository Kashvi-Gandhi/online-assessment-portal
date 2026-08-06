const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const {
  getAllProfessors,
  toggleProfessorStatus,
  getAllAssessments,
  getSystemStats,
  registerProfessor,
} = require('../controllers/adminController');

// All admin routes require a valid JWT with role = 'admin'
router.use(verifyToken, requireRole('admin'));

router.get('/stats',                        getSystemStats);
router.get('/professors',                   getAllProfessors);
router.post('/professors',                  registerProfessor);
router.patch('/professors/:userId/status',  toggleProfessorStatus);
router.get('/assessments',                  getAllAssessments);

module.exports = router;
