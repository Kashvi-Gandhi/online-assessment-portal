const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'quizpulse_dev_secret_change_in_production';

// ── DEV BYPASS ────────────────────────────────────────────────────────────────
// Auth middleware is disabled for UI development.
// All protected routes are accessible without a real JWT.
// TODO: Set DEV_BYPASS_AUTH=false in .env and restore real checks when DB is ready.
// ─────────────────────────────────────────────────────────────────────────────
const DEV_BYPASS_AUTH = true;

const verifyToken = (req, res, next) => {
  if (DEV_BYPASS_AUTH) {
    // Inject a mock user so downstream controllers can read req.user without crashing
    req.user = {
      user_id:  '00000000-0000-0000-0000-000000000001',
      login_id: 'dev-user',
      role:     'admin',
    };
    return next();
  }

  // ── REAL JWT CHECK (restore when DB is ready) ──────────────────────────────
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: 'Invalid or expired token' });
  }
  // ───────────────────────────────────────────────────────────────────────────
};

// Role-guard — also bypassed in dev mode
const requireRole = (role) => (req, res, next) => {
  if (DEV_BYPASS_AUTH) return next();

  if (!req.user || req.user.role !== role) {
    return res.status(403).json({
      success: false,
      message: `Access denied: requires ${role} role`,
    });
  }
  next();
};

module.exports = { verifyToken, requireRole };
