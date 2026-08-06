const bcrypt = require('bcryptjs');
const { sql, poolPromise } = require('../../config/db');

// GET /api/admin/professors
// usp_GetAllProfessors returns: user_id, login_id, full_name, email, is_active, created_at,
//                               role_name, total_assessments, total_student_attempts
const getAllProfessors = async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().execute('quiz.usp_GetAllProfessors');

    return res.status(200).json({
      success: true,
      professors: result.recordset,
    });
  } catch (error) {
    console.error('getAllProfessors error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching professors' });
  }
};

// PATCH /api/admin/professors/:userId/status
// Body: { is_active: 0 | 1 }
const toggleProfessorStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { is_active } = req.body;

    if (is_active === undefined) {
      return res.status(400).json({ success: false, message: 'is_active is required' });
    }

    const pool = await poolPromise;
    const result = await pool
      .request()
      .input('user_id',   sql.UniqueIdentifier, userId)
      .input('is_active', sql.Bit, is_active ? 1 : 0)
      .execute('quiz.usp_ToggleProfessorStatus');

    const rowsAffected = result.recordset[0]?.rows_affected ?? 0;
    if (rowsAffected === 0) {
      return res.status(404).json({ success: false, message: 'Professor not found' });
    }

    return res.status(200).json({
      success: true,
      message: is_active ? 'Professor reactivated' : 'Professor deactivated',
    });
  } catch (error) {
    console.error('toggleProfessorStatus error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating professor status' });
  }
};

// GET /api/admin/assessments
const getAllAssessments = async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().execute('quiz.usp_GetAllAssessments');

    return res.status(200).json({
      success: true,
      assessments: result.recordset,
    });
  } catch (error) {
    console.error('getAllAssessments error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching assessments' });
  }
};

// GET /api/admin/stats
const getSystemStats = async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().execute('quiz.usp_GetSystemStats');

    return res.status(200).json({
      success: true,
      stats: result.recordset[0],
    });
  } catch (error) {
    console.error('getSystemStats error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching stats' });
  }
};

// POST /api/admin/professors
// Body: { login_id (email), password, full_name, email }
const registerProfessor = async (req, res) => {
  try {
    const { login_id, password, full_name, email } = req.body;

    if (!login_id || !password) {
      return res.status(400).json({ success: false, message: 'login_id and password are required' });
    }

    // Use login_id as email if email not separately provided
    const emailToUse = email || login_id;

    const password_hash = await bcrypt.hash(password, 12);

    const pool = await poolPromise;
    const result = await pool
      .request()
      .input('login_id',      sql.NVarChar(255), login_id)
      .input('password_hash', sql.NVarChar(255), password_hash)
      .input('full_name',     sql.NVarChar(255), full_name || null)
      .input('email',         sql.NVarChar(255), emailToUse)
      .execute('quiz.usp_RegisterProfessor');

    const row = result.recordset[0];
    if (row?.result === 'DUPLICATE') {
      return res.status(409).json({ success: false, message: 'A professor with this email already exists' });
    }

    return res.status(201).json({
      success:  true,
      user_id:  row.new_user_id,
      message:  'Professor account created successfully',
    });
  } catch (error) {
    console.error('registerProfessor error:', error);
    return res.status(500).json({ success: false, message: 'Server error creating professor' });
  }
};

module.exports = {
  getAllProfessors,
  toggleProfessorStatus,
  getAllAssessments,
  getSystemStats,
  registerProfessor,
};
