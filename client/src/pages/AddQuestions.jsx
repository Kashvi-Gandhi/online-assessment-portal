import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { addQuestion } from '../services/api';

const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard'];
const QUESTION_TYPE_OPTIONS = [
  { value: 'rating', label: 'Rating' },
  { value: 'mcq_single', label: 'Single Choice' },
  { value: 'mcq_multiple', label: 'Multiple Choice' },
  { value: 'text_open', label: 'Open Text' },
  { value: 'number', label: 'Number' },
];

const initialFormState = {
  bankId: '',
  questionText: '',
  questionType: 'mcq_single',
  topic: '',
  difficulty: 'medium',
  isRequired: true,
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
};

const AddQuestions = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  // Local preview list — keeps questions added during this session
  const [questionList, setQuestionList] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.questionText.trim()) {
      newErrors.questionText = 'Question text is required';
    }

    if (!formData.topic.trim()) {
      newErrors.topic = 'Topic is required';
    }

    if (!formData.bankId.trim()) {
      newErrors.bankId = 'Question bank is required';
    }

    if (['mcq_single', 'mcq_multiple'].includes(formData.questionType)) {
      if (!formData.optionA.trim()) newErrors.optionA = 'Option A is required';
      if (!formData.optionB.trim()) newErrors.optionB = 'Option B is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const questionData = {
        assessment_id: assessmentId,
        bank_id: formData.bankId.trim(),
        question_text: formData.questionText,
        question_type: formData.questionType,
        topic: formData.topic,
        difficulty: formData.difficulty,
        is_required: formData.isRequired ? 1 : 0,
        option_a: ['mcq_single', 'mcq_multiple'].includes(formData.questionType) ? formData.optionA : null,
        option_b: ['mcq_single', 'mcq_multiple'].includes(formData.questionType) ? formData.optionB : null,
        option_c: ['mcq_single', 'mcq_multiple'].includes(formData.questionType) ? formData.optionC || null : null,
        option_d: ['mcq_single', 'mcq_multiple'].includes(formData.questionType) ? formData.optionD || null : null,
      };

      await addQuestion(questionData);

      // Add to local preview list
      setQuestionList([
        ...questionList,
        {
          ...questionData,
          // Assign a display number for the preview list
          displayNumber: questionList.length + 1,
        },
      ]);

      // Reset form for next question entry
      setFormData(initialFormState);
      setErrors({});
    } catch (err) {
      console.error('Error adding question:', err);
      alert('Failed to add question. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinish = () => {
    navigate('/professor/dashboard');
  };

  return (
    <div style={styles.container}>
      {/* Page Header */}
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Add Questions</h1>
          <p style={styles.assessmentIdText}>
            Assessment ID: <strong>{assessmentId}</strong>
          </p>
        </div>
        <button onClick={handleFinish} style={styles.finishButton}>
          ← Back to Dashboard
        </button>
      </div>

      <div style={styles.mainLayout}>
        {/* Question Form */}
        <div style={styles.formCard}>
          <h2 style={styles.sectionTitle}>New Question</h2>

          <form onSubmit={handleAddQuestion} style={styles.form}>
            {/* Question Text */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Question Text</label>
              <textarea
                name="questionText"
                value={formData.questionText}
                onChange={handleChange}
                style={errors.questionText ? { ...styles.textarea, ...styles.inputError } : styles.textarea}
                placeholder="Enter your question here..."
                rows={3}
              />
              {errors.questionText && (
                <span style={styles.errorText}>{errors.questionText}</span>
              )}
            </div>

            <div style={styles.twoColumn}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Topic</label>
                <input
                  type="text"
                  name="topic"
                  value={formData.topic}
                  onChange={handleChange}
                  style={errors.topic ? { ...styles.input, ...styles.inputError } : styles.input}
                  placeholder="e.g., Product Experience"
                />
                {errors.topic && <span style={styles.errorText}>{errors.topic}</span>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Question Type</label>
                <select name="questionType" value={formData.questionType} onChange={handleChange} style={styles.select}>
                  {QUESTION_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={styles.twoColumn}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Difficulty</label>
                <select name="difficulty" value={formData.difficulty} onChange={handleChange} style={styles.select}>
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
                  ))}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Question Bank</label>
                <input type="text" name="bankId" value={formData.bankId} onChange={handleChange} style={errors.bankId ? { ...styles.input, ...styles.inputError } : styles.input} placeholder="Question bank ID" />
                {errors.bankId && <span style={styles.errorText}>{errors.bankId}</span>}
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.checkboxLabel}>
                <input type="checkbox" checked={formData.isRequired} onChange={(e) => setFormData({ ...formData, isRequired: e.target.checked })} />
                <span style={{ marginLeft: '0.5rem' }}>Mandatory Question</span>
              </label>
            </div>

            {['mcq_single', 'mcq_multiple'].includes(formData.questionType) ? (
              <div style={styles.optionsSection}>
                <h3 style={styles.optionsTitle}>Answer Options</h3>
                <div style={styles.twoColumn}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Option A</label>
                    <input type="text" name="optionA" value={formData.optionA} onChange={handleChange} style={errors.optionA ? { ...styles.input, ...styles.inputError } : styles.input} placeholder="Enter option A" />
                    {errors.optionA && <span style={styles.errorText}>{errors.optionA}</span>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Option B</label>
                    <input type="text" name="optionB" value={formData.optionB} onChange={handleChange} style={errors.optionB ? { ...styles.input, ...styles.inputError } : styles.input} placeholder="Enter option B" />
                    {errors.optionB && <span style={styles.errorText}>{errors.optionB}</span>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Option C (Optional)</label>
                    <input type="text" name="optionC" value={formData.optionC} onChange={handleChange} style={styles.input} placeholder="Enter option C" />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Option D (Optional)</label>
                    <input type="text" name="optionD" value={formData.optionD} onChange={handleChange} style={styles.input} placeholder="Enter option D" />
                  </div>
                </div>
              </div>
            ) : null}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              style={submitting ? { ...styles.addButton, ...styles.addButtonDisabled } : styles.addButton}
            >
              {submitting ? 'Adding...' : '+ Add Question'}
            </button>
          </form>
        </div>

        {/* Questions Preview List */}
        <div style={styles.previewCard}>
          <h2 style={styles.sectionTitle}>
            Added Questions ({questionList.length})
          </h2>

          {questionList.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={styles.emptyStateText}>No questions added yet</p>
              <p style={styles.emptyStateSubtext}>
                Use the form to add questions to this assessment
              </p>
            </div>
          ) : (
            <div style={styles.questionsList}>
              {questionList.map((q) => (
                <div key={q.displayNumber} style={styles.questionItem}>
                  <div style={styles.questionItemHeader}>
                    <span style={styles.questionItemNumber}>Q{q.displayNumber}</span>
                    <div style={styles.questionItemMeta}>
                      <span style={getDifficultyBadgeStyle(q.difficulty)}>{q.difficulty}</span>
                      <span style={styles.marksBadge}>{q.is_required ? 'Required' : 'Optional'}</span>
                    </div>
                  </div>
                  <p style={styles.questionItemText}>{q.question_text}</p>
                  <p style={styles.questionItemTopic}>📌 {q.topic}</p>
                  <p style={styles.questionItemType}>Type: {q.question_type}</p>
                  {q.question_type === 'mcq_single' || q.question_type === 'mcq_multiple' ? (
                    <div style={styles.questionItemOptions}>
                      {['option_a', 'option_b', 'option_c', 'option_d'].filter((k) => q[k]).map((k) => (
                        <span key={k} style={styles.optionTag}>{k.split('_')[1].toUpperCase()}: {q[k]}</span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Dynamic styling for difficulty badge
const getDifficultyBadgeStyle = (difficulty) => {
  const base = {
    fontSize: '0.75rem',
    fontWeight: '600',
    padding: '0.25rem 0.6rem',
    borderRadius: '9999px',
    textTransform: 'capitalize',
  };

  switch (difficulty) {
    case 'easy':
      return { ...base, backgroundColor: '#D1FAE5', color: '#059669' };
    case 'hard':
      return { ...base, backgroundColor: '#FEE2E2', color: '#E11D48' };
    default: // medium
      return { ...base, backgroundColor: '#FEF3C7', color: '#D97706' };
  }
};

const styles = {
  container: {
    minHeight: 'calc(100vh - 64px)',
    backgroundColor: '#F8FAFC',
    padding: '2rem',
  },
  pageHeader: {
    maxWidth: '1200px',
    margin: '0 auto 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  pageTitle: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: '0 0 0.25rem 0',
  },
  assessmentIdText: {
    fontSize: '0.95rem',
    color: '#64748B',
    margin: 0,
  },
  finishButton: {
    backgroundColor: '#059669',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: '600',
  },
  mainLayout: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
    alignItems: 'start',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    padding: '2rem',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)',
  },
  previewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    padding: '2rem',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)',
    maxHeight: '85vh',
    overflowY: 'auto',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: '0 0 1.5rem 0',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  twoColumn: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#334155',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#334155',
  },
  input: {
    padding: '0.65rem 0.875rem',
    fontSize: '0.95rem',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    outline: 'none',
    fontFamily: 'inherit',
  },
  textarea: {
    padding: '0.65rem 0.875rem',
    fontSize: '0.95rem',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  select: {
    padding: '0.65rem 0.875rem',
    fontSize: '0.95rem',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    outline: 'none',
    fontFamily: 'inherit',
    backgroundColor: '#FFFFFF',
    cursor: 'pointer',
  },
  inputError: {
    borderColor: '#E11D48',
  },
  errorText: {
    fontSize: '0.8rem',
    color: '#E11D48',
  },
  optionsSection: {
    backgroundColor: '#F8FAFC',
    padding: '1.25rem',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  optionsTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#0F172A',
    margin: 0,
  },
  correctOptionGroup: {
    display: 'flex',
    gap: '1.25rem',
    flexWrap: 'wrap',
  },
  radioLabel: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#334155',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    padding: '0.875rem',
    fontSize: '1rem',
    fontWeight: '600',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  addButtonDisabled: {
    backgroundColor: '#94A3B8',
    cursor: 'not-allowed',
  },
  // Preview list styles
  emptyState: {
    textAlign: 'center',
    padding: '3rem 1rem',
  },
  emptyStateText: {
    fontSize: '1.125rem',
    fontWeight: '600',
    color: '#94A3B8',
    margin: '0 0 0.5rem 0',
  },
  emptyStateSubtext: {
    fontSize: '0.875rem',
    color: '#CBD5E1',
    margin: 0,
  },
  questionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  questionItem: {
    padding: '1.25rem',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  questionItemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
  },
  questionItemNumber: {
    fontSize: '0.875rem',
    fontWeight: '700',
    color: '#2563EB',
    backgroundColor: '#EFF6FF',
    padding: '0.25rem 0.65rem',
    borderRadius: '6px',
  },
  questionItemMeta: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  },
  marksBadge: {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: '#2563EB',
    backgroundColor: '#EFF6FF',
    padding: '0.25rem 0.6rem',
    borderRadius: '9999px',
  },
  questionItemText: {
    fontSize: '0.95rem',
    color: '#0F172A',
    fontWeight: '500',
    margin: '0 0 0.5rem 0',
    lineHeight: '1.5',
  },
  questionItemTopic: {
    fontSize: '0.8rem',
    color: '#64748B',
    margin: '0 0 0.25rem 0',
  },
  questionItemType: {
    fontSize: '0.8rem',
    color: '#475569',
    margin: '0 0 0.75rem 0',
  },
  questionItemOptions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  optionTag: {
    fontSize: '0.8rem',
    color: '#475569',
    padding: '0.3rem 0.5rem',
    borderRadius: '4px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
  },
  optionTagCorrect: {
    backgroundColor: '#D1FAE5',
    borderColor: '#059669',
    color: '#059669',
    fontWeight: '600',
  },
};

export default AddQuestions;
