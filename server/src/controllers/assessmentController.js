const { sql, poolPromise } = require('../../config/db');

// DEV_MODE: when true, professor_id sent from the frontend is ignored
// and NULL is passed to the SP so no FK lookup happens.
// Flip to false when real auth + real profile UUIDs are in place.
const DEV_MODE = true;

// POST /api/assessment/create
const createAssessment = async (req, res) => {
  try {
    const {
      professor_id,
      title,
      description,
      subject_name,
      department,
      academic_year,
      duration_minutes,
      start_time,
      end_time,
      pass_marks,
      negative_marking,
      status,
    } = req.body;

    const pool = await poolPromise;

    // In dev mode pass NULL for professor_id to avoid FK constraint failures
    // caused by the fake GUID from the login bypass.
    const resolvedProfessorId = DEV_MODE ? null : professor_id;

    const result = await pool
      .request()
      .input('professor_id',      sql.UniqueIdentifier, resolvedProfessorId)
      .input('title',             sql.VarChar(255),     title)
      .input('description',       sql.NVarChar(sql.MAX), description || null)
      .input('subject_name',      sql.VarChar(100),     subject_name)
      .input('department',        sql.VarChar(100),     department)
      .input('academic_year',     sql.VarChar(50),      academic_year)
      .input('duration_minutes',  sql.Int,              duration_minutes)
      .input('start_time',        sql.DateTime2,        start_time || null)
      .input('end_time',          sql.DateTime2,        end_time   || null)
      .input('pass_marks',        sql.Decimal(6, 2),    pass_marks        || 0)
      .input('negative_marking',  sql.Decimal(4, 2),    negative_marking  || 0)
      .input('status',            sql.VarChar(20),      status || 'draft')
      .execute('quiz.usp_CreateAssessment');

    const assessmentId = result.recordset[0].new_assessment_id;

    return res.status(201).json({
      success: true,
      assessment_id: assessmentId,
      message: 'Assessment created successfully',
    });
  } catch (error) {
    console.error('Error creating assessment:', error);
    return res.status(500).json({ success: false, message: 'Server error creating assessment' });
  }
};

// GET /api/assessment/:assessmentId/results
const getAssessmentResults = async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const pool = await poolPromise;

    const result = await pool
      .request()
      .input('assessment_id', sql.UniqueIdentifier, assessmentId)
      .execute('quiz.usp_GetAssessmentResults');

    return res.status(200).json({ success: true, results: result.recordset });
  } catch (error) {
    console.error('Error fetching results:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching results' });
  }
};

module.exports = { createAssessment, getAssessmentResults };
