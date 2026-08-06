import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchExamQuestions, submitStudentResponse } from '../services/api';
import Timer from '../components/Timer';

const TakeExam = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [studentInfo, setStudentInfo] = useState(null);
  const [examDuration, setExamDuration] = useState(60); // Default 60 minutes

  useEffect(() => {
    // Retrieve student info from sessionStorage
    const storedInfo = sessionStorage.getItem('studentInfo');
    if (!storedInfo) {
      alert('Please enter your details first');
      navigate('/student/start');
      return;
    }
    setStudentInfo(JSON.parse(storedInfo));

    // Fetch exam questions
    const loadQuestions = async () => {
      try {
        setLoading(true);
        const response = await fetchExamQuestions(assessmentId);
        
        if (response.data && response.data.length > 0) {
          setQuestions(response.data);
          // Initialize answers object
          const initialAnswers = {};
          response.data.forEach((q) => {
            initialAnswers[q.question_id] = null;
          });
          setAnswers(initialAnswers);
          
          // Set exam duration if available from first question's assessment info
          if (response.data[0].duration_minutes) {
            setExamDuration(response.data[0].duration_minutes);
          }
        } else {
          setError('No questions found for this assessment');
        }
      } catch (err) {
        console.error('Error fetching questions:', err);
        setError('Failed to load exam. Please check the Assessment ID and try again.');
      } finally {
        setLoading(false);
      }
    };

    loadQuestions();
  }, [assessmentId, navigate]);

  const handleOptionSelect = (questionId, option) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to submit your exam? You cannot change answers after submission.'
    );

    if (!confirmed) return;

    try {
      // Submit all answered questions
      const submissionPromises = Object.entries(answers)
        .filter(([_, answer]) => answer !== null) // Only submit answered questions
        .map(([questionId, selectedOption]) => {
          return submitStudentResponse({
            assessment_id: assessmentId,
            student_name: studentInfo.student_name,
            roll_number: studentInfo.roll_number,
            student_email: studentInfo.student_email,
            question_id: questionId,
            selected_option: selectedOption,
          });
        });

      await Promise.all(submissionPromises);
      setExamSubmitted(true);
      
      // Clear student info from sessionStorage
      sessionStorage.removeItem('studentInfo');
    } catch (err) {
      console.error('Error submitting exam:', err);
      alert('Failed to submit exam. Please try again.');
    }
  };

  const handleTimeUp = () => {
    alert('Time is up! Your exam will be submitted automatically.');
    handleSubmit();
  };

  // Loading state
  if (loading) {
    return (
      <div style={styles.centerContainer}>
        <div style={styles.loadingSpinner}>Loading exam...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div style={styles.centerContainer}>
        <div style={styles.errorCard}>
          <h2 style={styles.errorTitle}>⚠️ Error</h2>
          <p style={styles.errorMessage}>{error}</p>
          <button onClick={() => navigate('/student/start')} style={styles.backButton}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Submission confirmation screen
  if (examSubmitted) {
    const answeredCount = Object.values(answers).filter((a) => a !== null).length;
    return (
      <div style={styles.centerContainer}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}>✅</div>
          <h2 style={styles.successTitle}>Exam Submitted Successfully!</h2>
          <p style={styles.successMessage}>
            You answered {answeredCount} out of {questions.length} questions.
          </p>
          <p style={styles.successSubtext}>
            Your responses have been recorded. Results will be available after evaluation.
          </p>
          <button onClick={() => navigate('/')} style={styles.homeButton}>
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  // Main exam interface
  const currentQuestion = questions[currentQuestionIndex];
  const answeredCount = Object.values(answers).filter((a) => a !== null).length;

  return (
    <div style={styles.examContainer}>
      {/* Header with Timer */}
      <div style={styles.examHeader}>
        <div style={styles.progressInfo}>
          <span style={styles.questionCounter}>
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
          <span style={styles.answeredCounter}>
            Answered: {answeredCount}/{questions.length}
          </span>
        </div>
        <Timer durationMinutes={examDuration} onTimeUp={handleTimeUp} />
      </div>

      {/* Question Card */}
      <div style={styles.questionCard}>
        <div style={styles.questionHeader}>
          <span style={styles.questionNumber}>Q{currentQuestionIndex + 1}</span>
          <span style={styles.questionMarks}>{currentQuestion.allocated_marks} marks</span>
        </div>
        
        <p style={styles.questionText}>{currentQuestion.question_text}</p>

        {/* Options */}
        <div style={styles.optionsContainer}>
          {['option_a', 'option_b', 'option_c', 'option_d'].map((optionKey) => {
            const optionText = currentQuestion[optionKey];
            if (!optionText) return null;

            const isSelected = answers[currentQuestion.question_id] === optionKey;

            return (
              <div
                key={optionKey}
                onClick={() => handleOptionSelect(currentQuestion.question_id, optionKey)}
                style={isSelected ? { ...styles.option, ...styles.optionSelected } : styles.option}
              >
                <div style={isSelected ? { ...styles.radio, ...styles.radioSelected } : styles.radio}>
                  {isSelected && <div style={styles.radioInner}></div>}
                </div>
                <span style={styles.optionLabel}>
                  {optionKey.split('_')[1].toUpperCase()}
                </span>
                <span style={styles.optionText}>{optionText}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div style={styles.navigationBar}>
        <button
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          style={currentQuestionIndex === 0 ? { ...styles.navButton, ...styles.navButtonDisabled } : styles.navButton}
        >
          ← Previous
        </button>

        <div style={styles.questionIndicators}>
          {questions.map((_, index) => (
            <div
              key={index}
              onClick={() => setCurrentQuestionIndex(index)}
              style={
                index === currentQuestionIndex
                  ? { ...styles.indicator, ...styles.indicatorActive }
                  : answers[questions[index].question_id]
                  ? { ...styles.indicator, ...styles.indicatorAnswered }
                  : styles.indicator
              }
            >
              {index + 1}
            </div>
          ))}
        </div>

        {currentQuestionIndex === questions.length - 1 ? (
          <button onClick={handleSubmit} style={styles.submitButton}>
            Submit Test
          </button>
        ) : (
          <button onClick={handleNext} style={styles.navButton}>
            Next →
          </button>
        )}
      </div>
    </div>
  );
};

const styles = {
  examContainer: {
    minHeight: 'calc(100vh - 64px)',
    backgroundColor: '#F8FAFC',
    padding: '2rem',
  },
  centerContainer: {
    minHeight: 'calc(100vh - 64px)',
    backgroundColor: '#F8FAFC',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  loadingSpinner: {
    fontSize: '1.25rem',
    color: '#64748B',
    fontWeight: '500',
  },
  errorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '2.5rem',
    maxWidth: '500px',
    textAlign: 'center',
    border: '1px solid #E2E8F0',
  },
  errorTitle: {
    fontSize: '1.5rem',
    color: '#E11D48',
    margin: '0 0 1rem 0',
  },
  errorMessage: {
    fontSize: '1rem',
    color: '#64748B',
    marginBottom: '1.5rem',
  },
  backButton: {
    backgroundColor: '#64748B',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
  },
  successCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '3rem',
    maxWidth: '500px',
    textAlign: 'center',
    border: '1px solid #E2E8F0',
  },
  successIcon: {
    fontSize: '4rem',
    marginBottom: '1rem',
  },
  successTitle: {
    fontSize: '1.75rem',
    color: '#059669',
    margin: '0 0 1rem 0',
    fontWeight: '700',
  },
  successMessage: {
    fontSize: '1.125rem',
    color: '#0F172A',
    marginBottom: '0.75rem',
    fontWeight: '600',
  },
  successSubtext: {
    fontSize: '1rem',
    color: '#64748B',
    marginBottom: '2rem',
  },
  homeButton: {
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    padding: '0.875rem 2rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
  },
  examHeader: {
    maxWidth: '900px',
    margin: '0 auto 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: '1.25rem 1.5rem',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)',
  },
  progressInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  questionCounter: {
    fontSize: '1.125rem',
    fontWeight: '700',
    color: '#0F172A',
  },
  answeredCounter: {
    fontSize: '0.875rem',
    color: '#64748B',
  },
  questionCard: {
    maxWidth: '900px',
    margin: '0 auto 2rem',
    backgroundColor: '#FFFFFF',
    padding: '2.5rem',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)',
  },
  questionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  questionNumber: {
    fontSize: '0.875rem',
    fontWeight: '700',
    color: '#2563EB',
    backgroundColor: '#EFF6FF',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
  },
  questionMarks: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#059669',
    backgroundColor: '#F0FDF4',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
  },
  questionText: {
    fontSize: '1.25rem',
    color: '#0F172A',
    lineHeight: '1.8',
    marginBottom: '2rem',
    fontWeight: '500',
  },
  optionsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  option: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1.25rem',
    border: '2px solid #E2E8F0',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    backgroundColor: '#FFFFFF',
  },
  optionSelected: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  radio: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    border: '2px solid #CBD5E1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioSelected: {
    borderColor: '#2563EB',
  },
  radioInner: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    backgroundColor: '#2563EB',
  },
  optionLabel: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#475569',
    minWidth: '20px',
  },
  optionText: {
    fontSize: '1rem',
    color: '#0F172A',
    flex: 1,
  },
  navigationBar: {
    maxWidth: '900px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
  },
  navButton: {
    backgroundColor: '#64748B',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  navButtonDisabled: {
    backgroundColor: '#E2E8F0',
    color: '#94A3B8',
    cursor: 'not-allowed',
  },
  questionIndicators: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
    justifyContent: 'center',
    flex: 1,
  },
  indicator: {
    width: '36px',
    height: '36px',
    borderRadius: '6px',
    border: '2px solid #E2E8F0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#64748B',
    cursor: 'pointer',
    backgroundColor: '#FFFFFF',
    transition: 'all 0.2s',
  },
  indicatorActive: {
    borderColor: '#2563EB',
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
  },
  indicatorAnswered: {
    borderColor: '#059669',
    backgroundColor: '#F0FDF4',
    color: '#059669',
  },
  submitButton: {
    backgroundColor: '#059669',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
};

export default TakeExam;
