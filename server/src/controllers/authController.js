const sql = require('mssql');

// 1. LOGIN
const login = async (req, res) => {
    try {
        const { login_id, password } = req.body;

        const pool = await sql.connect();
        const result = await pool.request()
            .input('login_id', sql.VarChar(255), login_id)
            .execute('quiz.usp_Login');

        if (result.recordset.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials or inactive user' });
        }

        const user = result.recordset[0];

        // Direct Plain Text Comparison
        if (user.password !== password) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Return user info (excluding password)
        const { password: _, ...userData } = user;
        return res.json({ success: true, user: userData });

    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ success: false, message: 'Server error during login' });
    }
};

// 2. REGISTER PROFESSOR / CREATOR
const registerProfessor = async (req, res) => {
    try {
        const { login_id, password, full_name, email } = req.body;

        const pool = await sql.connect();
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

// EXPORT BOTH FUNCTIONS
module.exports = {
    login,
    registerProfessor
};