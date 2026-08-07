const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'quizpulse_dev_secret_change_in_production';

// ── DEV BYPASS ────────────────────────────────────────────────────────────────
// Disable only for local development if you explicitly want to bypass auth.
// For this app we now require a real JWT and the login response carries the user identity.
// ─────────────────────────────────────────────────────────────────────────────
const DEV_BYPASS_AUTH = false;

const verifyToken = (req, res, next) => {
  if (DEV_BYPASS_AUTH) {
    req.user = {
      user_id:  '00000000-0000-0000-0000-000000000001',
      login_id: 'dev-user',
      role:     'professor',
    };
    return next();
  }

  // ── REAL JWT CHECK ───────────────────────────────────────────────────────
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
