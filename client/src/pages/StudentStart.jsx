import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const StudentStart = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    assessmentId: '',
    studentName: '',
    rollNumber: '',
    studentEmail: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.assessmentId.trim()) {
      newErrors.assessmentId = 'Assessment ID is required';
    }

    if (!formData.studentName.trim()) {
      newErrors.studentName = 'Full name is required';
    }

    if (!formData.rollNumber.trim()) {
      newErrors.rollNumber = 'Roll number is required';
    }

    if (!formData.studentEmail.trim()) {
      newErrors.studentEmail = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.studentEmail)) {
      newErrors.studentEmail = 'Please enter a valid email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Store student info in sessionStorage for use during exam
    sessionStorage.setItem('studentInfo', JSON.stringify({
      student_name: formData.studentName,
      roll_number: formData.rollNumber,
      student_email: formData.studentEmail,
    }));

    // Navigate to the exam page with assessment ID
    navigate(`/student/exam/${formData.assessmentId}`);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Start Your Assessment</h1>
          <p style={styles.subtitle}>
            Enter your details below to begin the test
          </p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Assessment ID */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Assessment ID</label>
            <input
              type="text"
              name="assessmentId"
              value={formData.assessmentId}
              onChange={handleChange}
              style={errors.assessmentId ? { ...styles.input, ...styles.inputError } : styles.input}
              placeholder="Enter assessment ID"
            />
            {errors.assessmentId && (
              <span style={styles.errorText}>{errors.assessmentId}</span>
            )}
          </div>

          {/* Full Name */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Full Name</label>
            <input
              type="text"
              name="studentName"
              value={formData.studentName}
              onChange={handleChange}
              style={errors.studentName ? { ...styles.input, ...styles.inputError } : styles.input}
              placeholder="Enter your full name"
            />
            {errors.studentName && (
              <span style={styles.errorText}>{errors.studentName}</span>
            )}
          </div>

          {/* Roll Number */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Roll Number</label>
            <input
              type="text"
              name="rollNumber"
              value={formData.rollNumber}
              onChange={handleChange}
              style={errors.rollNumber ? { ...styles.input, ...styles.inputError } : styles.input}
              placeholder="Enter your roll number"
            />
            {errors.rollNumber && (
              <span style={styles.errorText}>{errors.rollNumber}</span>
            )}
          </div>

          {/* Email */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              name="studentEmail"
              value={formData.studentEmail}
              onChange={handleChange}
              style={errors.studentEmail ? { ...styles.input, ...styles.inputError } : styles.input}
              placeholder="your.email@example.com"
            />
            {errors.studentEmail && (
              <span style={styles.errorText}>{errors.studentEmail}</span>
            )}
          </div>

          {/* Submit Button */}
          <button type="submit" style={styles.submitButton}>
            Start Assessment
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
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
    border: '1px solid #E2E8F0',
    maxWidth: '500px',
    width: '100%',
    padding: '2.5rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '1.875rem',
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
  inputError: {
    borderColor: '#E11D48',
  },
  errorText: {
    fontSize: '0.875rem',
    color: '#E11D48',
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
};

export default StudentStart;
