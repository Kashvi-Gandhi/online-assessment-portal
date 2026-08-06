const { sql, poolPromise } = require('../../config/db');

// POST /api/question/add
const addQuestion = async (req, res) => {
  try {
    const {
      bank_id,
      assessment_id,
      question_text,
      question_type,
      topic,
      difficulty,
      allocated_marks,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
    } = req.body;

    const pool = await poolPromise;

    // Guard: refuse if the assessment already has student attempts (is_locked = 1)
    // This prevents professors from changing questions after marking has begun
    if (assessment_id) {
      const lockCheck = await pool
        .request()
        .input('assessment_id', sql.UniqueIdentifier, assessment_id)
        .execute('quiz.usp_CheckAssessmentLocked');

      const lockRow = lockCheck.recordset[0];
      if (lockRow && (lockRow.is_locked === true || lockRow.attempt_count > 0)) {
        return res.status(423).json({
          success: false,
          message: 'This assessment is locked because students have already attempted it. Questions cannot be modified.',
        });
      }
    }

    const result = await pool
      .request()
      .input('bank_id', sql.UniqueIdentifier, bank_id || null)
      .input('assessment_id', sql.UniqueIdentifier, assessment_id || null)
      .input('question_text', sql.NVarChar(sql.MAX), question_text)
      .input('question_type', sql.VarChar(20), question_type || 'mcq_single')
      .input('topic', sql.VarChar(100), topic || 'General')
      .input('difficulty', sql.VarChar(20), difficulty || 'medium')
      .input('allocated_marks', sql.Decimal(5, 2), allocated_marks || 1.00)
      .input('option_a', sql.NVarChar(sql.MAX), option_a)
      .input('option_b', sql.NVarChar(sql.MAX), option_b)
      .input('option_c', sql.NVarChar(sql.MAX), option_c || null)
      .input('option_d', sql.NVarChar(sql.MAX), option_d || null)
      .input('correct_option', sql.VarChar(10), correct_option)
      .execute('quiz.usp_AddQuestion');

    return res.status(201).json({
      success: true,
      question_id: result.recordset[0].new_question_id,
      message: 'Question added successfully',
    });
  } catch (error) {
    console.error('Error adding question:', error);
    return res.status(500).json({ success: false, message: 'Server error adding question' });
  }
};

module.exports = {
  addQuestion,
};
