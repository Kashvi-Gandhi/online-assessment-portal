const jwt = require('jsonwebtoken');
const { poolPromise, sql } = require('../../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'quizpulse_dev_secret_change_in_production';

// 1. LOGIN
const login = async (req, res) => {
    try {
        const { login_id, password } = req.body;

        const pool = await poolPromise;
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database connection failed' });
        }

        const result = await pool.request()
            .input('login_id', sql.VarChar(255), login_id)
            .execute('quiz.usp_Login');

        if (result.recordset.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials or inactive user' });
        }

        const user = result.recordset[0];

        // Plain text comparison
        if (user.password) {
            if (user.password !== password) {
                return res.status(401).json({ success: false, message: 'Invalid credentials' });
            }
        } else if (user.password_hash) {
            const bcrypt = require('bcryptjs');
            const passwordMatches = await bcrypt.compare(password, user.password_hash);
            if (!passwordMatches) {
                return res.status(401).json({ success: false, message: 'Invalid credentials' });
            }
        }

        // Generate JWT Token
        const token = jwt.sign({
            user_id: user.user_id || user.id,
            login_id: user.login_id || user.email,
            role: user.role,
            full_name: user.full_name,
        }, JWT_SECRET, { expiresIn: '8h' });

        const { password_hash, password: _, ...userData } = user;
        return res.json({
            success: true,
            token,
            role: user.role,
            user: {
                ...userData,
                user_id: user.user_id || user.id,
                login_id: user.login_id || user.email,
                full_name: user.full_name,
            },
        });

    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ success: false, message: 'Server error during login' });
    }
};

// 2. REGISTER PROFESSOR / CREATOR
const registerProfessor = async (req, res) => {
    try {
        const { login_id, password, full_name, email } = req.body;

        const pool = await poolPromise;
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database connection failed' });
        }

        const result = await pool.request()
            .input('login_id', sql.VarChar(255), login_id)
            .input('password', sql.NVarChar(255), password)
            .input('full_name', sql.VarChar(255), full_name)
            .input('email', sql.VarChar(255), email)
            .execute('quiz.usp_RegisterProfessor');

        const status = result.recordset[0].result;

        if (status === 'DUPLICATE') {
            return res.status(400).json({ success: false, message: 'Email already exists' });
        }

        return res.json({ 
            success: true, 
            message: 'Professor registered successfully',
            user_id: result.recordset[0].new_user_id 
        });

    } catch (err) {
        console.error('Register error:', err);
        return res.status(500).json({ success: false, message: 'Server error during registration' });
    }
};

module.exports = {
    login,
    registerProfessor
};