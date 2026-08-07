import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSurveyAnalytics } from '../services/api';

const SurveyAnalytics = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true);
        const response = await getSurveyAnalytics(assessmentId);
        setAnalytics(response.data);
      } catch (err) {
        console.error('Error loading analytics:', err);
        setError('Failed to load survey analytics.');
      } finally {
        setLoading(false);
      }
    };

    if (assessmentId) loadAnalytics();
  }, [assessmentId]);

  const stats = useMemo(() => {
    if (!analytics?.responses) return null;

    const responses = analytics.responses;
    const ratingQuestions = responses.filter((item) => item.question_type === 'rating');
    const singleChoiceQuestions = responses.filter((item) => item.question_type === 'mcq_single');
    const multiChoiceQuestions = responses.filter((item) => item.question_type === 'mcq_multiple');
    const textQuestions = responses.filter((item) => item.question_type === 'text_open');

    const aggregateRating = (questionId) => {
      const values = responses.filter((item) => item.question_id === questionId && item.response_value).map((item) => Number(item.response_value));
      if (!values.length) return null;
      const avg = values.reduce((sum, value) => sum + value, 0) / values.length;
      return avg.toFixed(1);
    };

    const aggregateChoice = (questionId, questionType) => {
      const entries = responses.filter((item) => item.question_id === questionId && item.response_value);
      if (!entries.length) return [];
      const counts = entries.reduce((acc, item) => {
        const value = item.response_value;
        if (questionType === 'mcq_multiple') {
          try {
            const parsed = JSON.parse(value);
            parsed.forEach((choice) => {
              acc[choice] = (acc[choice] || 0) + 1;
            });
          } catch {
            acc[value] = (acc[value] || 0) + 1;
          }
        } else {
          acc[value] = (acc[value] || 0) + 1;
        }
        return acc;
      }, {});

      const total = entries.length;
      return Object.entries(counts).map(([label, count]) => ({ label, count, percent: Math.round((count / total) * 100) }));
    };

    return {
      totalResponses: analytics.total_responses || 0,
      ratingQuestions,
      singleChoiceQuestions,
      multiChoiceQuestions,
      textQuestions,
      aggregateRating,
      aggregateChoice,
    };
  }, [analytics]);

  if (loading) {
    return <div style={styles.center}>Loading analytics...</div>;
  }

  if (error) {
    return <div style={styles.center}>{error}</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.title}>Survey Analytics</h1>
          <p style={styles.subtitle}>Review feedback trends and participant responses.</p>
        </div>
        <button onClick={() => navigate('/professor/dashboard')} style={styles.backButton}>← Back to Dashboard</button>
      </div>

      <div style={styles.summaryGrid}>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Total Responses</p>
          <p style={styles.summaryValue}>{stats?.totalResponses ?? 0}</p>
        </div>
      </div>

      <div style={styles.sectionGrid}>
        {stats?.ratingQuestions?.length ? (
          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>Average Ratings</h2>
            {stats.ratingQuestions.map((question) => {
              const uniqueId = question.question_id || `${question.question_text}-${question.question_type}`;
              const avg = stats.aggregateRating(uniqueId);
              return (
                <div key={uniqueId} style={styles.cardRow}>
                  <p style={styles.questionText}>{question.question_text}</p>
                  <p style={styles.metricValue}>{avg ?? '—'} / 5</p>
                </div>
              );
            })}
          </div>
        ) : null}

        {(stats?.singleChoiceQuestions?.length || stats?.multiChoiceQuestions?.length) ? (
          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>Choice Breakdown</h2>
            {[...stats.singleChoiceQuestions, ...stats.multiChoiceQuestions].map((question) => {
              const uniqueId = question.question_id || `${question.question_text}-${question.question_type}`;
              const breakdown = stats.aggregateChoice(uniqueId, question.question_type);
              return (
                <div key={uniqueId} style={styles.choiceBlock}>
                  <p style={styles.questionText}>{question.question_text}</p>
                  {breakdown.map((entry) => (
                    <div key={`${uniqueId}-${entry.label}`} style={styles.progressRow}>
                      <div style={styles.progressMeta}>
                        <span>{entry.label}</span>
                        <span>{entry.percent}%</span>
                      </div>
                      <div style={styles.progressBarTrack}>
                        <div style={{ ...styles.progressBarFill, width: `${entry.percent}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      {stats?.textQuestions?.length ? (
        <div style={styles.panel}>
          <h2 style={styles.panelTitle}>Open Feedback</h2>
          <div style={styles.feedbackList}>
            {stats.textQuestions.map((item, index) => (
              <div key={`${item.question_id || index}-${index}`} style={styles.feedbackCard}>
                <p style={styles.questionText}>{item.question_text}</p>
                <p style={styles.feedbackValue}>{item.response_value || 'No additional feedback provided.'}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

const styles = {
  container: { minHeight: 'calc(100vh - 64px)', backgroundColor: '#F8FAFC', padding: '2rem' },
  headerRow: { maxWidth: '1100px', margin: '0 auto 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' },
  title: { fontSize: '2rem', fontWeight: '700', color: '#0F172A', margin: '0 0 0.25rem' },
  subtitle: { color: '#64748B', margin: 0 },
  backButton: { backgroundColor: '#2563EB', color: '#FFFFFF', border: 'none', padding: '0.75rem 1rem', borderRadius: '8px', cursor: 'pointer' },
  center: { minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B' },
  summaryGrid: { maxWidth: '1100px', margin: '0 auto 1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' },
  summaryCard: { backgroundColor: '#FFFFFF', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0' },
  summaryLabel: { margin: '0 0 0.35rem', color: '#64748B' },
  summaryValue: { margin: 0, fontSize: '1.75rem', fontWeight: '700', color: '#0F172A' },
  sectionGrid: { maxWidth: '1100px', margin: '0 auto 1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' },
  panel: { backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', padding: '1.25rem' },
  panelTitle: { marginTop: 0, fontSize: '1.1rem', fontWeight: '700', color: '#0F172A' },
  cardRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #F1F5F9' },
  questionText: { margin: 0, color: '#0F172A', fontWeight: '600' },
  metricValue: { margin: 0, color: '#2563EB', fontWeight: '700' },
  choiceBlock: { marginBottom: '1rem' },
  progressRow: { marginTop: '0.6rem' },
  progressMeta: { display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#475569', marginBottom: '0.25rem' },
  progressBarTrack: { width: '100%', height: '8px', backgroundColor: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#2563EB', borderRadius: '999px' },
  feedbackList: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  feedbackCard: { padding: '0.9rem', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' },
  feedbackValue: { margin: '0.5rem 0 0', color: '#475569', lineHeight: '1.6' },
};

export default SurveyAnalytics;
