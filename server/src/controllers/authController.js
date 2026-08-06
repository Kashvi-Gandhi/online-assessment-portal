const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sql, poolPromise } = require('../../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'quizpulse_dev_secret_change_in_production';
const JWT_EXPIRES_IN = '8h';

// POST /api/auth/login
// usp_Login returns: user_id, login_id, password_hash, role, is_active, full_name, email
const login = async (req, res) => {
  try {
    const { login_id, password } = req.body;

    if (!login_id || !password) {
      return res.status(400).json({ success: false, message: 'login_id and password are required' });
    }

    const pool = await poolPromise;

    const result = await pool
      .request()
      .input('login_id', sql.NVarChar(255), login_id)
      .execute('quiz.usp_Login');

    const user = result.recordset[0];

    // No row = user not found or deactivated
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials or account is deactivated',
      });
    }

    // Verify password against stored bcrypt hash
    const passwordValid = await bcrypt.compare(password, user.password_hash);
    if (!passwordValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Issue JWT — role_name from usp_Login is aliased as 'role'
    const token = jwt.sign(
      {
        user_id:  user.user_id,
        login_id: user.login_id,
        role:     user.role,      // 'professor' | 'admin'
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      success:   true,
      token,
      role:      user.role,
      user_id:   user.user_id,
      login_id:  user.login_id,
      full_name: user.full_name || user.login_id,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

module.exports = { login };
