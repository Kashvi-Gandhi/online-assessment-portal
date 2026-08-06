import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAssessmentResults } from '../services/api';

const ResultsView = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResults = async () => {
      try {
        setLoading(true);
        const response = await getAssessmentResults(assessmentId);
        
        if (response.data) {
          // Group submissions by student
          const studentResults = processResults(response.data);
          setResults(studentResults);
        }
      } catch (err) {
        console.error('Error fetching results:', err);
        setError('Failed to load results. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, [assessmentId]);

  // Process raw submission data into student-level summaries
  const processResults = (rawData) => {
    const studentMap = {};

    rawData.forEach((submission) => {
      const key = submission.student_email || submission.roll_number;

      if (!studentMap[key]) {
        studentMap[key] = {
          student_name: submission.student_name,
          roll_number: submission.roll_number,
          student_email: submission.student_email,
          marks_awarded: 0,
          submission_time: submission.submission_time,
          submissions: [],
        };
      }

      studentMap[key].marks_awarded += submission.marks_awarded || 0;
      studentMap[key].submissions.push(submission);
    });

    return Object.values(studentMap).sort((a, b) => b.marks_awarded - a.marks_awarded);
  };

  // Format date/time
  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Loading state
  if (loading) {
    return (
      <div style={styles.centerContainer}>
        <div style={styles.loadingText}>Loading results...</div>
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
          <button onClick={() => navigate('/professor/dashboard')} style={styles.backButton}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const totalStudents = results.length;
  const averageMarks = totalStudents > 0
    ? (results.reduce((sum, r) => sum + r.marks_awarded, 0) / totalStudents).toFixed(2)
    : 0;
  const highestMarks = totalStudents > 0 ? Math.max(...results.map((r) => r.marks_awarded)) : 0;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.pageTitle}>Assessment Results</h1>
          <p style={styles.assessmentIdText}>
            Assessment ID: <strong>{assessmentId}</strong>
          </p>
        </div>
        <button onClick={() => navigate('/professor/dashboard')} style={styles.backButton}>
          ← Back to Dashboard
        </button>
      </div>

      {/* Statistics Cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>👥</div>
          <div>
            <p style={styles.statLabel}>Total Students</p>
            <p style={styles.statValue}>{totalStudents}</p>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>📊</div>
          <div>
            <p style={styles.statLabel}>Average Marks</p>
            <p style={styles.statValue}>{averageMarks}</p>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>🏆</div>
          <div>
            <p style={styles.statLabel}>Highest Marks</p>
            <p style={styles.statValue}>{highestMarks}</p>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div style={styles.tableCard}>
        {totalStudents === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyStateText}>No submissions yet</p>
            <p style={styles.emptyStateSubtext}>
              Student results will appear here once they complete the assessment
            </p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeaderRow}>
                  <th style={styles.tableHeader}>Rank</th>
                  <th style={styles.tableHeader}>Student Name</th>
                  <th style={styles.tableHeader}>Roll Number</th>
                  <th style={styles.tableHeader}>Email</th>
                  <th style={styles.tableHeader}>Marks Awarded</th>
                  <th style={styles.tableHeader}>Submission Time</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => (
                  <tr key={index} style={styles.tableRow}>
                    <td style={styles.tableCell}>
                      <span style={getRankBadgeStyle(index + 1)}>#{index + 1}</span>
                    </td>
                    <td style={styles.tableCell}>{result.student_name}</td>
                    <td style={styles.tableCell}>{result.roll_number}</td>
                    <td style={styles.tableCell}>{result.student_email}</td>
                    <td style={styles.tableCell}>
                      <span style={styles.marksBadge}>{result.marks_awarded}</span>
                    </td>
                    <td style={styles.tableCell}>{formatDateTime(result.submission_time)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// Dynamic rank badge styling
const getRankBadgeStyle = (rank) => {
  const base = {
    fontSize: '0.875rem',
    fontWeight: '700',
    padding: '0.35rem 0.75rem',
    borderRadius: '9999px',
    display: 'inline-block',
  };

  if (rank === 1) {
    return { ...base, backgroundColor: '#FEF3C7', color: '#D97706' };
  } else if (rank === 2) {
    return { ...base, backgroundColor: '#E2E8F0', color: '#475569' };
  } else if (rank === 3) {
    return { ...base, backgroundColor: '#FED7AA', color: '#C2410C' };
  } else {
    return { ...base, backgroundColor: '#F1F5F9', color: '#64748B' };
  }
};

const styles = {
  container: {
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
  loadingText: {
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
  header: {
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
  backButton: {
    backgroundColor: '#64748B',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: '600',
  },
  statsGrid: {
    maxWidth: '1200px',
    margin: '0 auto 2rem',
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1.5rem',
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)',
  },
  statIcon: {
    fontSize: '2.5rem',
  },
  statLabel: {
    fontSize: '0.875rem',
    color: '#64748B',
    margin: '0 0 0.25rem 0',
    fontWeight: '500',
  },
  statValue: {
    fontSize: '1.75rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: 0,
  },
  tableCard: {
    maxWidth: '1200px',
    margin: '0 auto',
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)',
    overflow: 'hidden',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  emptyStateText: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#94A3B8',
    margin: '0 0 0.5rem 0',
  },
  emptyStateSubtext: {
    fontSize: '0.95rem',
    color: '#CBD5E1',
    margin: 0,
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeaderRow: {
    backgroundColor: '#F8FAFC',
    borderBottom: '2px solid #E2E8F0',
  },
  tableHeader: {
    padding: '1rem 1.5rem',
    textAlign: 'left',
    fontSize: '0.875rem',
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  tableRow: {
    borderBottom: '1px solid #F1F5F9',
    transition: 'background-color 0.15s',
  },
  tableCell: {
    padding: '1.25rem 1.5rem',
    fontSize: '0.95rem',
    color: '#0F172A',
  },
  marksBadge: {
    fontSize: '0.95rem',
    fontWeight: '700',
    color: '#059669',
    backgroundColor: '#D1FAE5',
    padding: '0.35rem 0.85rem',
    borderRadius: '9999px',
    display: 'inline-block',
  },
};

export default ResultsView;
