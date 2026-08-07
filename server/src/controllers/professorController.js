const { sql, poolPromise } = require('../../config/db');

// DEV_MODE: true  → ignore professor_id param, return ALL assessments/banks
// DEV_MODE: false → filter by professor_id (real auth required)
const DEV_MODE = false;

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

    // --- REAL MODE ---
    const { professorId } = req.params;
    const resolvedProfessorId = professorId || req.user?.user_id;
    if (!resolvedProfessorId) {
      return res.status(401).json({ success: false, message: 'You must be signed in to view your surveys' });
    }
    if (req.user?.user_id && resolvedProfessorId !== req.user.user_id) {
      return res.status(403).json({ success: false, message: 'You can only view your own surveys' });
    }
    const result = await pool
      .request()
      .input('professor_id', sql.UniqueIdentifier, resolvedProfessorId)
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
    const resolvedProfessorId = professorId || req.user?.user_id;
    if (!resolvedProfessorId) {
      return res.status(401).json({ success: false, message: 'You must be signed in to view your question banks' });
    }
    if (req.user?.user_id && resolvedProfessorId !== req.user.user_id) {
      return res.status(403).json({ success: false, message: 'You can only view your own question banks' });
    }
    const result = await pool
      .request()
      .input('professor_id', sql.UniqueIdentifier, resolvedProfessorId)
      .execute('quiz.usp_GetQuestionBanksByProfessor');

    return res.status(200).json({ success: true, banks: result.recordset });
  } catch (error) {
    console.error('getQuestionBanksByProfessor error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching question banks' });
  }
};

module.exports = { getAssessmentsByProfessor, getQuestionBanksByProfessor };
