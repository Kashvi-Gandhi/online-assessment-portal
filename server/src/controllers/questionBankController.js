const { sql, poolPromise } = require('../../config/db');

const DEV_MODE = true;

// POST /api/question-bank/create
const createQuestionBank = async (req, res) => {
  try {
    const { professor_id, title, subject_name, department, academic_year, description } = req.body;

    if (!title || !subject_name || !department || !academic_year) {
      return res.status(400).json({ success: false, message: 'title, subject_name, department, and academic_year are required' });
    }

    const pool = await poolPromise;

    // In dev mode pass NULL for professor_id to avoid FK constraint failures
    const resolvedProfessorId = DEV_MODE ? null : professor_id;

    const result = await pool
      .request()
      .input('professor_id',  sql.UniqueIdentifier, resolvedProfessorId)
      .input('title',         sql.VarChar(200),     title)
      .input('subject_name',  sql.VarChar(100),     subject_name)
      .input('department',    sql.VarChar(100),     department)
      .input('academic_year', sql.VarChar(20),      academic_year)
      .input('description',   sql.NVarChar(sql.MAX), description || null)
      .execute('quiz.usp_CreateQuestionBank');

    return res.status(201).json({
      success: true,
      bank_id: result.recordset[0].new_bank_id,
      message: 'Question bank created successfully',
    });
  } catch (error) {
    console.error('createQuestionBank error:', error);
    return res.status(500).json({ success: false, message: 'Server error creating question bank' });
  }
};

module.exports = { createQuestionBank };
