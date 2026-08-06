import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAssessment } from '../services/api';

const CreateAssessment = () => {
  const navigate = useNavigate();

  // Pre-fill professor ID from sessionStorage auth
  const getDefaultProfessorId = () => {
    try {
      const authData = sessionStorage.getItem('professorAuth');
      return authData ? JSON.parse(authData).professor_id || '' : '';
    } catch {
      return '';
    }
  };

  const [formData, setFormData] = useState({
    professorId: getDefaultProfessorId(),
    title: '',
    description: '',
    subjectName: '',
    department: '',
    academicYear: '',
    durationMinutes: '',
    startTime: '',
    endTime: '',
    passMarks: '',
    negativeMarking: false,
    status: 'draft',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });

    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.professorId.trim()) {
      newErrors.professorId = 'Professor ID is required';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Assessment title is required';
    }

    if (!formData.subjectName.trim()) {
      newErrors.subjectName = 'Subject name is required';
    }

    if (!formData.department.trim()) {
      newErrors.department = 'Department is required';
    }

    if (!formData.academicYear.trim()) {
      newErrors.academicYear = 'Academic year is required';
    }

    if (!formData.durationMinutes || formData.durationMinutes <= 0) {
      newErrors.durationMinutes = 'Duration must be greater than 0';
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    }

    if (!formData.endTime) {
      newErrors.endTime = 'End time is required';
    }

    if (formData.startTime && formData.endTime && new Date(formData.startTime) >= new Date(formData.endTime)) {
      newErrors.endTime = 'End time must be after start time';
    }

    if (!formData.passMarks || formData.passMarks < 0) {
      newErrors.passMarks = 'Pass marks must be 0 or greater';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const assessmentData = {
        professor_id: formData.professorId,
        title: formData.title,
        description: formData.description,
        subject_name: formData.subjectName,
        department: formData.department,
        academic_year: formData.academicYear,
        duration_minutes: parseInt(formData.durationMinutes, 10),
        start_time: formData.startTime,
        end_time: formData.endTime,
        pass_marks: parseInt(formData.passMarks, 10),
        negative_marking: formData.negativeMarking,
        status: formData.status,
      };

      const response = await createAssessment(assessmentData);

      // Extract assessment_id from response
      const assessmentId = response.data.assessment_id || response.data.id;

      alert('Assessment created successfully!');
      
      // Navigate to dashboard (professor can then add questions from dashboard)
      navigate('/professor/dashboard');
    } catch (err) {
      console.error('Error creating assessment:', err);
      alert('Failed to create assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.headerTop}>
            <button onClick={() => navigate('/professor/dashboard')} style={styles.backLink}>
              ← Back to Dashboard
            </button>
          </div>
          <h1 style={styles.title}>Create New Assessment</h1>
          <p style={styles.subtitle}>
            Fill in the details below to create a new exam
          </p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Professor ID */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Professor ID</label>
            <input
              type="text"
              name="professorId"
              value={formData.professorId}
              onChange={handleChange}
              style={errors.professorId ? { ...styles.input, ...styles.inputError } : styles.input}
              placeholder="Enter your professor ID"
            />
            {errors.professorId && (
              <span style={styles.errorText}>{errors.professorId}</span>
            )}
          </div>

          {/* Assessment Title */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Assessment Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              style={errors.title ? { ...styles.input, ...styles.inputError } : styles.input}
              placeholder="e.g., Mid-Term Exam - Data Structures"
            />
            {errors.title && (
              <span style={styles.errorText}>{errors.title}</span>
            )}
          </div>

          {/* Description */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Description (Optional)</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              style={styles.textarea}
              placeholder="Brief description of the assessment"
              rows={3}
            />
          </div>

          {/* Two Column Layout */}
          <div style={styles.twoColumn}>
            {/* Subject Name */}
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
              {errors.subjectName && (
                <span style={styles.errorText}>{errors.subjectName}</span>
              )}
            </div>

            {/* Department */}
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
              {errors.department && (
                <span style={styles.errorText}>{errors.department}</span>
              )}
            </div>
          </div>

          {/* Academic Year and Duration */}
          <div style={styles.twoColumn}>
            {/* Academic Year */}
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
              {errors.academicYear && (
                <span style={styles.errorText}>{errors.academicYear}</span>
              )}
            </div>

            {/* Duration */}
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
              {errors.durationMinutes && (
                <span style={styles.errorText}>{errors.durationMinutes}</span>
              )}
            </div>
          </div>

          {/* Start and End Time */}
          <div style={styles.twoColumn}>
            {/* Start Time */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Start Time</label>
              <input
                type="datetime-local"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                style={errors.startTime ? { ...styles.input, ...styles.inputError } : styles.input}
              />
              {errors.startTime && (
                <span style={styles.errorText}>{errors.startTime}</span>
              )}
            </div>

            {/* End Time */}
            <div style={styles.formGroup}>
              <label style={styles.label}>End Time</label>
              <input
                type="datetime-local"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                style={errors.endTime ? { ...styles.input, ...styles.inputError } : styles.input}
              />
              {errors.endTime && (
                <span style={styles.errorText}>{errors.endTime}</span>
              )}
            </div>
          </div>

          {/* Pass Marks */}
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
            />
            {errors.passMarks && (
              <span style={styles.errorText}>{errors.passMarks}</span>
            )}
          </div>

          {/* Negative Marking Checkbox */}
          <div style={styles.checkboxGroup}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="negativeMarking"
                checked={formData.negativeMarking}
                onChange={handleChange}
                style={styles.checkbox}
              />
              <span>Enable Negative Marking</span>
            </label>
          </div>

          {/* Status */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              style={styles.select}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            style={submitting ? { ...styles.submitButton, ...styles.submitButtonDisabled } : styles.submitButton}
          >
            {submitting ? 'Creating...' : 'Create Assessment'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: 'calc(100vh - 64px)',
    backgroundColor: '#F8FAFC',
    padding: '2rem',
  },
  card: {
    maxWidth: '900px',
    margin: '0 auto',
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
    border: '1px solid #E2E8F0',
    padding: '2.5rem',
  },
  header: {
    marginBottom: '2rem',
  },
  headerTop: {
    marginBottom: '1.25rem',
  },
  backLink: {
    background: 'none',
    border: 'none',
    color: '#2563EB',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    padding: 0,
    textDecoration: 'none',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: '0 0 0.5rem 0',
  },
  subtitle: {
    fontSize: '1rem',
    color: '#64748B',
    margin: 0,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  twoColumn: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#334155',
  },
  input: {
    padding: '0.75rem 1rem',
    fontSize: '1rem',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    outline: 'none',
    transition: 'all 0.2s',
    fontFamily: 'inherit',
  },
  textarea: {
    padding: '0.75rem 1rem',
    fontSize: '1rem',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    outline: 'none',
    transition: 'all 0.2s',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  select: {
    padding: '0.75rem 1rem',
    fontSize: '1rem',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    outline: 'none',
    transition: 'all 0.2s',
    fontFamily: 'inherit',
    backgroundColor: '#FFFFFF',
    cursor: 'pointer',
  },
  inputError: {
    borderColor: '#E11D48',
  },
  errorText: {
    fontSize: '0.875rem',
    color: '#E11D48',
  },
  checkboxGroup: {
    display: 'flex',
    alignItems: 'center',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.95rem',
    color: '#334155',
    cursor: 'pointer',
    fontWeight: '500',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
  },
  submitButton: {
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    padding: '0.875rem 1.5rem',
    fontSize: '1rem',
    fontWeight: '600',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginTop: '0.5rem',
  },
  submitButtonDisabled: {
    backgroundColor: '#94A3B8',
    cursor: 'not-allowed',
  },
};

export default CreateAssessment;
