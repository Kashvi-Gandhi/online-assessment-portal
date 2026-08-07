import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ParticipantStart = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    surveyId: '',
    participantName: '',
    participantId: '',
    participantEmail: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.surveyId.trim()) newErrors.surveyId = 'Survey ID is required';
    if (!formData.participantName.trim()) newErrors.participantName = 'Full name is required';
    if (!formData.participantId.trim()) newErrors.participantId = 'Participant ID is required';
    if (!formData.participantEmail.trim()) newErrors.participantEmail = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.participantEmail)) newErrors.participantEmail = 'Please enter a valid email';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    sessionStorage.setItem('participantInfo', JSON.stringify({
      participant_name: formData.participantName,
      roll_number: formData.participantId,
      participant_email: formData.participantEmail,
    }));
    navigate(`/participant/survey/${formData.surveyId}`);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Start Your Survey</h1>
          <p style={styles.subtitle}>Enter your details to begin sharing your feedback.</p>
        </div>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Survey ID</label>
            <input type="text" name="surveyId" value={formData.surveyId} onChange={handleChange} style={errors.surveyId ? { ...styles.input, ...styles.inputError } : styles.input} placeholder="Enter survey ID" />
            {errors.surveyId && <span style={styles.errorText}>{errors.surveyId}</span>}
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Participant Name</label>
            <input type="text" name="participantName" value={formData.participantName} onChange={handleChange} style={errors.participantName ? { ...styles.input, ...styles.inputError } : styles.input} placeholder="Enter your full name" />
            {errors.participantName && <span style={styles.errorText}>{errors.participantName}</span>}
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Participant ID</label>
            <input type="text" name="participantId" value={formData.participantId} onChange={handleChange} style={errors.participantId ? { ...styles.input, ...styles.inputError } : styles.input} placeholder="Enter participant ID" />
            {errors.participantId && <span style={styles.errorText}>{errors.participantId}</span>}
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Email Address</label>
            <input type="email" name="participantEmail" value={formData.participantEmail} onChange={handleChange} style={errors.participantEmail ? { ...styles.input, ...styles.inputError } : styles.input} placeholder="your.email@example.com" />
            {errors.participantEmail && <span style={styles.errorText}>{errors.participantEmail}</span>}
          </div>
          <button type="submit" style={styles.submitButton}>Start Survey</button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: 'calc(100vh - 64px)', backgroundColor: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' },
  card: { backgroundColor: '#FFFFFF', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.07)', border: '1px solid #E2E8F0', maxWidth: '500px', width: '100%', padding: '2.5rem' },
  header: { textAlign: 'center', marginBottom: '2rem' },
  title: { fontSize: '1.875rem', fontWeight: '700', color: '#0F172A', margin: '0 0 0.5rem 0' },
  subtitle: { fontSize: '1rem', color: '#64748B', margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  label: { fontSize: '0.875rem', fontWeight: '600', color: '#334155' },
  input: { padding: '0.75rem 1rem', fontSize: '1rem', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', fontFamily: 'inherit' },
  inputError: { borderColor: '#E11D48' },
  errorText: { fontSize: '0.875rem', color: '#E11D48' },
  submitButton: { backgroundColor: '#2563EB', color: '#FFFFFF', padding: '0.875rem 1.5rem', fontSize: '1rem', fontWeight: '600', border: 'none', borderRadius: '8px', cursor: 'pointer' },
};

export default ParticipantStart;
