const { sql, poolPromise } = require('../../config/db');

// DEV_MODE: true  → ignore professor_id param, return ALL assessments/banks
// DEV_MODE: false → filter by professor_id (real auth required)
const DEV_MODE = true;

// GET /api/professor/:professorId/assessments
const getAssessmentsByProfessor = async (req, res) => {
  try {
    const pool = await poolPromise;

    if (DEV_MODE) {
      // Return ALL assessments without filtering by professor_id
      // Uses the admin-level SP which returns everything
      const result = await pool.request().execute('quiz.usp_GetAllAssessments');
      return res.status(200).json({
        success: true,
        assessments: result.recordset,
      });
    }

    // --- REAL MODE (restore when auth is working) ---
    const { professorId } = req.params;
    if (req.user.user_id !== professorId) {
      return res.status(403).json({ success: false, message: 'You can only view your own assessments' });
    }
    const result = await pool
      .request()
      .input('professor_id', sql.UniqueIdentifier, professorId)
      .execute('quiz.usp_GetAssessmentsByProfessor');

    return res.status(200).json({ success: true, assessments: result.recordset });
  } catch (error) {
    console.error('getAssessmentsByProfessor error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching assessments' });
  }
};

// GET /api/professor/:professorId/banks
const getQuestionBanksByProfessor = async (req, res) => {
  try {
    const pool = await poolPromise;

    if (DEV_MODE) {
      // Return ALL question banks in dev mode
      const result = await pool.request().execute('quiz.usp_GetAllQuestionBanks');
      return res.status(200).json({ success: true, banks: result.recordset });
    }

    // --- REAL MODE ---
    const { professorId } = req.params;
    const result = await pool
      .request()
      .input('professor_id', sql.UniqueIdentifier, professorId)
      .execute('quiz.usp_GetQuestionBanksByProfessor');

    return res.status(200).json({ success: true, banks: result.recordset });
  } catch (error) {
    console.error('getQuestionBanksByProfessor error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching question banks' });
  }
};

module.exports = { getAssessmentsByProfessor, getQuestionBanksByProfessor };
