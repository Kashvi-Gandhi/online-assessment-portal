const { sql, poolPromise } = require('../../config/db');

// GET /api/student/exam/:assessmentId - Fetch exam questions
const getExamQuestions = async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const pool = await poolPromise;

    const result = await pool
      .request()
      .input('assessment_id', sql.UniqueIdentifier, assessmentId)
      .execute('quiz.usp_GetExamQuestionsForStudent');

    return res.status(200).json({
      success: true,
      questions: result.recordset,
    });
  } catch (error) {
    console.error('Error fetching exam questions:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching questions' });
  }
};

// POST /api/student/submit - Submit student response & auto-grade
const submitResponse = async (req, res) => {
  try {
    const { assessment_id, student_name, roll_number, student_email, question_id, selected_option } = req.body;
    const pool = await poolPromise;

    await pool
      .request()
      .input('assessment_id', sql.UniqueIdentifier, assessment_id)
      .input('student_name', sql.VarChar(255), student_name)
      .input('roll_number', sql.VarChar(100), roll_number)
      .input('student_email', sql.VarChar(255), student_email || null)
      .input('question_id', sql.UniqueIdentifier, question_id)
      .input('selected_option', sql.VarChar(10), selected_option)
      .execute('quiz.usp_SubmitStudentResponse');

    return res.status(200).json({
      success: true,
      message: 'Response submitted and graded successfully',
    });
  } catch (error) {
    console.error('Error submitting response:', error);
    return res.status(500).json({ success: false, message: 'Server error submitting response' });
  }
};

module.exports = {
  getExamQuestions,
  submitResponse,
};