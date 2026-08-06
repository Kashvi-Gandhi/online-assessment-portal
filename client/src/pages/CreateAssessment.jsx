import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAssessment } from '../services/api';

const CreateAssessment = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subjectName: '',
    department: '',
    academicYear: '',
    durationMinutes: '',
    startTime: '',
    endTime: '',
    passMarks: '',
    negativeMarking: '0',
    status: 'draft',
  });

  const [errors, setErrors]         = useState({});
  const [submitting, setSubmitting]  = useState(false);
  const [apiError, setApiError]      = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
    if (apiError)     setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim())        newErrors.title        = 'Title is required';
    if (!formData.subjectName.trim())  newErrors.subjectName  = 'Subject name is required';
    if (!formData.department.trim())   newErrors.department   = 'Department is required';
    if (!formData.academicYear.trim()) newErrors.academicYear = 'Academic year is required';

    const dur = parseInt(formData.durationMinutes, 10);
    if (!formData.durationMinutes || isNaN(dur) || dur <= 0)
      newErrors.durationMinutes = 'Duration must be greater than 0';

    if (!formData.startTime) newErrors.startTime = 'Start time is required';
    if (!formData.endTime)   newErrors.endTime   = 'End time is required';

    if (formData.startTime && formData.endTime &&
        new Date(formData.startTime) >= new Date(formData.endTime))
      newErrors.endTime = 'End time must be after start time';

    const pm = parseFloat(formData.passMarks);
    if (formData.passMarks === '' || isNaN(pm) || pm < 0)
      newErrors.passMarks = 'Pass marks must be 0 or greater';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setApiError('');

    try {
      // professor_id is null in dev mode — backend resolves it
      const payload = {
        professor_id:     null,
        title:            formData.title.trim(),
        description:      formData.description.trim() || null,
        subject_name:     formData.subjectName.trim(),
        department:       formData.department.trim(),
        academic_year:    formData.academicYear.trim(),
        duration_minutes: parseInt(formData.durationMinutes, 10),
        start_time:       formData.startTime,
        end_time:         formData.endTime,
        pass_marks:       parseFloat(formData.passMarks),
        negative_marking: parseFloat(formData.negativeMarking) || 0,
        status:           formData.status,
      };

      const response = await createAssessment(payload);
      const assessmentId = response.data.assessment_id;

      // Go straight to adding questions for this new assessment
      navigate(`/professor/questions/${assessmentId}`);
    } catch (err) {
      console.error('Error creating assessment:', err);
      setApiError(err.response?.data?.message || 'Failed to create assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <button onClick={() => navigate('/professor/dashboard')} style={styles.backLink}>
            ← Back to Dashboard
          </button>
          <h1 style={styles.title}>Create New Assessment</h1>
          <p style={styles.subtitle}>Fill in the details below to create a new exam</p>
        </div>

        {apiError && <div style={styles.errorBanner}>⚠️ {apiError}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>

          {/* Title */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Assessment Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              style={errors.title ? { ...styles.input, ...styles.inputError } : styles.input}
              placeholder="e.g., Mid-Term Exam – Data Structures"
            />
            {errors.title && <span style={styles.errorText}>{errors.title}</span>}
          </div>

          {/* Description */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Description <span style={styles.optional}>(Optional)</span></label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              style={styles.textarea}
              placeholder="Brief description of the assessment"
              rows={3}
            />
          </div>

          {/* Subject / Department */}
          <div style={styles.twoColumn}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Subject Name</label>
              <input
                type="text"
                name="subjectName"
                value={formData.subjectName}
                onChange={handleChange}
                style={errors.subjectName ? { ...styles.input, ...styles.inputError } : styles.input}
                placeholder="e.g., Data Structures"
              />
              {errors.subjectName && <span style={styles.errorText}>{errors.subjectName}</span>}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Department</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                style={errors.department ? { ...styles.input, ...styles.inputError } : styles.input}
                placeholder="e.g., Computer Science"
              />
              {errors.department && <span style={styles.errorText}>{errors.department}</span>}
            </div>
          </div>

          {/* Academic Year / Duration */}
          <div style={styles.twoColumn}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Academic Year</label>
              <input
                type="text"
                name="academicYear"
                value={formData.academicYear}
                onChange={handleChange}
                style={errors.academicYear ? { ...styles.input, ...styles.inputError } : styles.input}
                placeholder="e.g., 2024-2025"
              />
              {errors.academicYear && <span style={styles.errorText}>{errors.academicYear}</span>}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Duration (Minutes)</label>
              <input
                type="number"
                name="durationMinutes"
                value={formData.durationMinutes}
                onChange={handleChange}
                style={errors.durationMinutes ? { ...styles.input, ...styles.inputError } : styles.input}
                placeholder="e.g., 60"
                min="1"
              />
              {errors.durationMinutes && <span style={styles.errorText}>{errors.durationMinutes}</span>}
            </div>
          </div>

          {/* Start / End Time */}
          <div style={styles.twoColumn}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Start Time</label>
              <input
                type="datetime-local"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                style={errors.startTime ? { ...styles.input, ...styles.inputError } : styles.input}
              />
              {errors.startTime && <span style={styles.errorText}>{errors.startTime}</span>}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>End Time</label>
              <input
                type="datetime-local"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                style={errors.endTime ? { ...styles.input, ...styles.inputError } : styles.input}
              />
              {errors.endTime && <span style={styles.errorText}>{errors.endTime}</span>}
            </div>
          </div>

          {/* Pass Marks / Negative Marking */}
          <div style={styles.twoColumn}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Pass Marks</label>
              <input
                type="number"
                name="passMarks"
                value={formData.passMarks}
                onChange={handleChange}
                style={errors.passMarks ? { ...styles.input, ...styles.inputError } : styles.input}
                placeholder="e.g., 40"
                min="0"
                step="0.5"
              />
              {errors.passMarks && <span style={styles.errorText}>{errors.passMarks}</span>}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Negative Marking <span style={styles.optional}>(marks deducted per wrong answer)</span></label>
              <input
                type="number"
                name="negativeMarking"
                value={formData.negativeMarking}
                onChange={handleChange}
                style={styles.input}
                placeholder="0 = disabled"
                min="0"
                step="0.25"
              />
            </div>
          </div>

          {/* Status */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Status</label>
            <select name="status" value={formData.status} onChange={handleChange} style={styles.select}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={submitting ? { ...styles.submitButton, ...styles.submitButtonDisabled } : styles.submitButton}
          >
            {submitting ? 'Creating...' : 'Create Assessment & Add Questions →'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: 'calc(100vh - 64px)', backgroundColor: '#F8FAFC', padding: '2rem' },
  card: { maxWidth: '800px', margin: '0 auto', backgroundColor: '#FFFFFF', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.07)', border: '1px solid #E2E8F0', padding: '2.5rem' },
  header: { marginBottom: '2rem' },
  backLink: { background: 'none', border: 'none', color: '#2563EB', fontSize: '0.95rem', fontWeight: '600', cursor: 'pointer', padding: '0 0 1.25rem 0', display: 'block' },
  title: { fontSize: '2rem', fontWeight: '700', color: '#0F172A', margin: '0 0 0.5rem 0' },
  subtitle: { fontSize: '1rem', color: '#64748B', margin: 0 },
  errorBanner: { backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#991B1B', padding: '0.875rem 1rem', borderRadius: '8px', fontSize: '0.9rem', fontWeight: '500', marginBottom: '1.5rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  twoColumn: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  label: { fontSize: '0.875rem', fontWeight: '600', color: '#334155' },
  optional: { fontWeight: '400', color: '#94A3B8', fontSize: '0.8rem' },
  input: { padding: '0.75rem 1rem', fontSize: '1rem', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', fontFamily: 'inherit' },
  textarea: { padding: '0.75rem 1rem', fontSize: '1rem', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', fontFamily: 'inherit', resize: 'vertical' },
  select: { padding: '0.75rem 1rem', fontSize: '1rem', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', fontFamily: 'inherit', backgroundColor: '#FFFFFF', cursor: 'pointer' },
  inputError: { borderColor: '#E11D48' },
  errorText: { fontSize: '0.875rem', color: '#E11D48' },
  submitButton: { backgroundColor: '#2563EB', color: '#FFFFFF', padding: '0.875rem 1.5rem', fontSize: '1rem', fontWeight: '600', border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '0.5rem' },
  submitButtonDisabled: { backgroundColor: '#94A3B8', cursor: 'not-allowed' },
};

export default CreateAssessment;
