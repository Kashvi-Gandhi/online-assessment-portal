import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchSurveyQuestions, submitParticipantResponse } from '../services/api';

const QUESTION_TYPE_OPTIONS = {
  rating: 'Rating',
  mcq_single: 'Single Choice',
  mcq_multiple: 'Multiple Choice',
  text_open: 'Open Text',
  number: 'Number',
};

const TakeSurvey = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [participantInfo, setParticipantInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    const storedInfo = sessionStorage.getItem('participantInfo');
    if (!storedInfo) {
      navigate('/participant/start');
      return;
    }

    setParticipantInfo(JSON.parse(storedInfo));

    const loadQuestions = async () => {
      try {
        setLoading(true);
        const response = await fetchSurveyQuestions(assessmentId);
        if (response.data && response.data.length > 0) {
          setQuestions(response.data);
          const initialAnswers = {};
          response.data.forEach((question) => {
            initialAnswers[question.question_id] = question.question_type === 'mcq_multiple' ? [] : '';
          });
          setAnswers(initialAnswers);
        } else {
          setError('No survey questions found for this survey.');
        }
      } catch (err) {
        console.error('Error loading survey questions:', err);
        setError('Unable to load the survey. Please check the survey ID and try again.');
      } finally {
        setLoading(false);
      }
    };

    loadQuestions();
  }, [assessmentId, navigate]);

  const requiredQuestionIds = useMemo(() => questions.filter((q) => q.is_required === 1).map((q) => q.question_id), [questions]);

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setValidationErrors((prev) => ({ ...prev, [questionId]: '' }));
  };

  const handleMultiSelect = (questionId, optionValue) => {
    setAnswers((prev) => {
      const current = prev[questionId] || [];
      if (current.includes(optionValue)) {
        return { ...prev, [questionId]: current.filter((item) => item !== optionValue) };
      }
      return { ...prev, [questionId]: [...current, optionValue] };
    });
  };

  const validateAnswers = () => {
    const errors = {};
    requiredQuestionIds.forEach((questionId) => {
      const value = answers[questionId];
      if (value === '' || value === null || value === undefined || (Array.isArray(value) && value.length === 0)) {
        errors[questionId] = 'This response is required.';
      }
    });
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateAnswers()) return;

    setSubmitting(true);
    try {
      const payload = {
        assessment_id: assessmentId,
        participant_name: participantInfo?.participant_name,
        roll_number: participantInfo?.roll_number,
        participant_email: participantInfo?.participant_email,
        responses: Object.entries(answers)
          .filter(([, value]) => value !== '' && value !== null && value !== undefined && (!Array.isArray(value) || value.length > 0))
          .map(([questionId, value]) => ({
            question_id: questionId,
            selected_option: value,
          })),
      };

      await submitParticipantResponse(payload);
      sessionStorage.removeItem('participantInfo');
      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting survey:', err);
      setError('We could not record your feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={styles.center}>Loading survey...</div>;
  }

  if (error) {
    return <div style={styles.center}><div style={styles.card}>{error}</div></div>;
  }

  if (submitted) {
    return (
      <div style={styles.center}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}>✓</div>
          <h2 style={styles.successTitle}>Thank you for completing this survey!</h2>
          <p style={styles.successText}>Your feedback has been recorded.</p>
          <button onClick={() => navigate('/')} style={styles.homeButton}>Return Home</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.headerRow}>
          <div>
            <h1 style={styles.title}>Share Your Feedback</h1>
            <p style={styles.subtitle}>Please respond to each question below.</p>
          </div>
          <div style={styles.badge}>Survey</div>
        </div>

        {questions.map((question, index) => {
          const value = answers[question.question_id];
          const isRequired = question.is_required === 1;
          return (
            <div key={question.question_id} style={styles.questionCard}>
              <div style={styles.questionHeader}>
                <h3 style={styles.questionText}>{index + 1}. {question.question_text}</h3>
                {isRequired ? <span style={styles.requiredBadge}>Required *</span> : null}
              </div>
              <p style={styles.questionType}>{QUESTION_TYPE_OPTIONS[question.question_type] || question.question_type}</p>

              {question.question_type === 'rating' ? (
                <div style={styles.ratingRow}>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleAnswerChange(question.question_id, String(num))}
                      style={value === String(num) ? { ...styles.starButton, ...styles.starButtonActive } : styles.starButton}
                    >
                      ★
                    </button>
                  ))}
                </div>
              ) : null}

              {question.question_type === 'mcq_single' ? (
                <div style={styles.choiceList}>
                  {['option_a', 'option_b', 'option_c', 'option_d'].map((optionKey) => {
                    const optionText = question[optionKey];
                    if (!optionText) return null;
                    const isSelected = value === optionKey;
                    return (
                      <label key={optionKey} style={isSelected ? { ...styles.choiceItem, ...styles.choiceItemSelected } : styles.choiceItem}>
                        <input type="radio" name={question.question_id} checked={isSelected} onChange={() => handleAnswerChange(question.question_id, optionKey)} />
                        <span style={styles.choiceLabel}>{optionText}</span>
                      </label>
                    );
                  })}
                </div>
              ) : null}

              {question.question_type === 'mcq_multiple' ? (
                <div style={styles.choiceList}>
                  {['option_a', 'option_b', 'option_c', 'option_d'].map((optionKey) => {
                    const optionText = question[optionKey];
                    if (!optionText) return null;
                    const isSelected = Array.isArray(value) && value.includes(optionKey);
                    return (
                      <label key={optionKey} style={isSelected ? { ...styles.choiceItem, ...styles.choiceItemSelected } : styles.choiceItem}>
                        <input type="checkbox" checked={isSelected} onChange={() => handleMultiSelect(question.question_id, optionKey)} />
                        <span style={styles.choiceLabel}>{optionText}</span>
                      </label>
                    );
                  })}
                </div>
              ) : null}

              {question.question_type === 'text_open' ? (
                <textarea
                  value={value || ''}
                  onChange={(e) => handleAnswerChange(question.question_id, e.target.value)}
                  style={styles.textarea}
                  rows={5}
                  placeholder="Share your feedback here..."
                />
              ) : null}

              {question.question_type === 'number' ? (
                <input
                  type="number"
                  value={value || ''}
                  onChange={(e) => handleAnswerChange(question.question_id, e.target.value)}
                  style={styles.input}
                  placeholder="Enter a number"
                />
              ) : null}

              {validationErrors[question.question_id] ? <p style={styles.validationMessage}>{validationErrors[question.question_id]}</p> : null}
            </div>
          );
        })}

        <button type="button" onClick={handleSubmit} disabled={submitting} style={submitting ? { ...styles.submitButton, ...styles.submitButtonDisabled } : styles.submitButton}>
          {submitting ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: 'calc(100vh - 64px)', backgroundColor: '#F8FAFC', padding: '2rem' },
  center: { minHeight: 'calc(100vh - 64px)', backgroundColor: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' },
  card: { maxWidth: '900px', margin: '0 auto', backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '1px solid #E2E8F0' },
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' },
  title: { margin: '0 0 0.35rem', fontSize: '1.9rem', color: '#0F172A' },
  subtitle: { margin: 0, color: '#64748B' },
  badge: { backgroundColor: '#EFF6FF', color: '#2563EB', padding: '0.55rem 0.85rem', borderRadius: '999px', fontWeight: '700' },
  questionCard: { padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1rem', backgroundColor: '#F8FAFC' },
  questionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '0.35rem' },
  questionText: { margin: 0, fontSize: '1rem', fontWeight: '700', color: '#0F172A' },
  requiredBadge: { color: '#DC2626', fontWeight: '700', fontSize: '0.85rem' },
  questionType: { margin: '0 0 0.75rem', color: '#64748B', fontSize: '0.9rem' },
  ratingRow: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' },
  starButton: { border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', width: '44px', height: '44px', borderRadius: '999px', fontSize: '1.25rem', cursor: 'pointer' },
  starButtonActive: { backgroundColor: '#FBBF24', color: '#FFFFFF', borderColor: '#F59E0B' },
  choiceList: { display: 'flex', flexDirection: 'column', gap: '0.65rem' },
  choiceItem: { display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.75rem 0.9rem', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', cursor: 'pointer' },
  choiceItemSelected: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
  choiceLabel: { color: '#0F172A' },
  textarea: { width: '100%', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem', resize: 'vertical', fontFamily: 'inherit' },
  input: { width: '100%', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem', fontFamily: 'inherit' },
  validationMessage: { margin: '0.5rem 0 0', color: '#DC2626', fontSize: '0.9rem' },
  submitButton: { width: '100%', backgroundColor: '#2563EB', color: '#FFFFFF', border: 'none', borderRadius: '10px', padding: '0.9rem 1rem', cursor: 'pointer', fontWeight: '700' },
  submitButtonDisabled: { backgroundColor: '#94A3B8', cursor: 'not-allowed' },
  successCard: { backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '2.5rem', textAlign: 'center', maxWidth: '560px', border: '1px solid #E2E8F0' },
  successIcon: { fontSize: '3rem', color: '#16A34A' },
  successTitle: { marginBottom: '0.5rem', color: '#0F172A' },
  successText: { color: '#64748B', marginBottom: '1.25rem' },
  homeButton: { backgroundColor: '#2563EB', color: '#FFFFFF', border: 'none', borderRadius: '10px', padding: '0.8rem 1.2rem', cursor: 'pointer' },
};

export default TakeSurvey;
