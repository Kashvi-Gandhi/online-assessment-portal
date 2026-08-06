import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAssessmentsByProfessor } from '../services/api';

const ProfessorDashboard = () => {
  const navigate = useNavigate();

  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [professorInfo, setProfessorInfo] = useState(null);

  useEffect(() => {
    // Check authentication
    const authData = sessionStorage.getItem('professorAuth');
    if (!authData) {
      navigate('/professor/login');
      return;
    }

    const professor = JSON.parse(authData);
    setProfessorInfo(professor);

    // Load assessments
    const loadAssessments = async () => {
      try {
        setLoading(true);
        const response = await getAssessmentsByProfessor(professor.professor_id);
        
        if (response.data) {
          setAssessments(response.data);
        }
      } catch (err) {
        console.error('Error fetching assessments:', err);
        // If API endpoint doesn't exist yet, show empty state instead of error
        setAssessments([]);
      } finally {
        setLoading(false);
      }
    };

    loadAssessments();
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem('professorAuth');
    navigate('/professor/login');
  };

  const handleCreateNew = () => {
    navigate('/professor/create');
  };

  const handleAddQuestions = (assessmentId) => {
    navigate(`/professor/questions/${assessmentId}`);
  };

  const handleViewResults = (assessmentId) => {
    navigate(`/professor/results/${assessmentId}`);
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'Not set';
    const date = new Date(dateStr);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadgeStyle = (status) => {
    const base = {
      fontSize: '0.75rem',
      fontWeight: '600',
      padding: '0.35rem 0.75rem',
      borderRadius: '9999px',
      textTransform: 'capitalize',
    };

    switch (status?.toLowerCase()) {
      case 'published':
        return { ...base, backgroundColor: '#D1FAE5', color: '#059669' };
      case 'archived':
        return { ...base, backgroundColor: '#E2E8F0', color: '#64748B' };
      default: // draft
        return { ...base, backgroundColor: '#FEF3C7', color: '#D97706' };
    }
  };

  // Loading state
  if (loading) {
    return (
      <div style={styles.centerContainer}>
        <div style={styles.loadingText}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Dashboard Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.pageTitle}>Professor Dashboard</h1>
          <p style={styles.welcomeText}>
            Welcome, <strong>{professorInfo?.professor_id}</strong>
          </p>
        </div>
        <div style={styles.headerActions}>
          <button onClick={handleCreateNew} style={styles.createButton}>
            + Create Assessment
          </button>
          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>📚</div>
          <div>
            <p style={styles.statLabel}>Total Assessments</p>
            <p style={styles.statValue}>{assessments.length}</p>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>✅</div>
          <div>
            <p style={styles.statLabel}>Published</p>
            <p style={styles.statValue}>
              {assessments.filter((a) => a.status?.toLowerCase() === 'published').length}
            </p>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>📝</div>
          <div>
            <p style={styles.statLabel}>Drafts</p>
            <p style={styles.statValue}>
              {assessments.filter((a) => a.status?.toLowerCase() === 'draft').length}
            </p>
          </div>
        </div>
      </div>

      {/* Assessments List */}
      <div style={styles.content}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Your Assessments</h2>
        </div>

        {assessments.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>📋</div>
            <h3 style={styles.emptyTitle}>No assessments yet</h3>
            <p style={styles.emptyText}>
              Create your first assessment to get started
            </p>
            <button onClick={handleCreateNew} style={styles.emptyButton}>
              + Create Your First Assessment
            </button>
          </div>
        ) : (
          <div style={styles.assessmentGrid}>
            {assessments.map((assessment) => (
              <div key={assessment.assessment_id} style={styles.assessmentCard}>
                {/* Card Header */}
                <div style={styles.cardHeader}>
                  <div>
                    <h3 style={styles.cardTitle}>{assessment.title}</h3>
                    <p style={styles.cardSubject}>{assessment.subject_name}</p>
                  </div>
                  <span style={getStatusBadgeStyle(assessment.status)}>
                    {assessment.status || 'draft'}
                  </span>
                </div>

                {/* Card Body */}
                <div style={styles.cardBody}>
                  {assessment.description && (
                    <p style={styles.cardDescription}>{assessment.description}</p>
                  )}

                  <div style={styles.cardMeta}>
                    <div style={styles.metaItem}>
                      <span style={styles.metaIcon}>🏢</span>
                      <span style={styles.metaText}>{assessment.department}</span>
                    </div>
                    <div style={styles.metaItem}>
                      <span style={styles.metaIcon}>📅</span>
                      <span style={styles.metaText}>{assessment.academic_year}</span>
                    </div>
                  </div>

                  <div style={styles.cardMeta}>
                    <div style={styles.metaItem}>
                      <span style={styles.metaIcon}>⏱️</span>
                      <span style={styles.metaText}>{assessment.duration_minutes} minutes</span>
                    </div>
                    <div style={styles.metaItem}>
                      <span style={styles.metaIcon}>✓</span>
                      <span style={styles.metaText}>Pass: {assessment.pass_marks} marks</span>
                    </div>
                  </div>

                  <div style={styles.cardTiming}>
                    <p style={styles.timingLabel}>Starts:</p>
                    <p style={styles.timingValue}>{formatDateTime(assessment.start_time)}</p>
                  </div>
                </div>

                {/* Card Footer - Action Buttons */}
                <div style={styles.cardFooter}>
                  <button
                    onClick={() => handleAddQuestions(assessment.assessment_id)}
                    style={styles.actionButton}
                    title="Add or manage questions"
                  >
                    ➕ Add Questions
                  </button>
                  <button
                    onClick={() => handleViewResults(assessment.assessment_id)}
                    style={{ ...styles.actionButton, ...styles.actionButtonSecondary }}
                    title="View student submissions"
                  >
                    📊 View Results
                  </button>
                </div>

                {/* Assessment ID Badge */}
                <div style={styles.cardIdBadge}>
                  ID: {assessment.assessment_id}
                </div>
              </div>
            ))}
          </div>
        )}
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
  header: {
    maxWidth: '1200px',
    margin: '0 auto 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  pageTitle: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: '0 0 0.25rem 0',
  },
  welcomeText: {
    fontSize: '1rem',
    color: '#64748B',
    margin: 0,
  },
  headerActions: {
    display: 'flex',
    gap: '1rem',
  },
  createButton: {
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#FFFFFF',
    color: '#64748B',
    padding: '0.75rem 1.5rem',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: '600',
  },
  statsGrid: {
    maxWidth: '1200px',
    margin: '0 auto 2rem',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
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
  content: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  sectionHeader: {
    marginBottom: '1.5rem',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: 0,
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '2px dashed #E2E8F0',
    padding: '4rem 2rem',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '4rem',
    marginBottom: '1rem',
  },
  emptyTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: '0 0 0.5rem 0',
  },
  emptyText: {
    fontSize: '1rem',
    color: '#64748B',
    marginBottom: '2rem',
  },
  emptyButton: {
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    padding: '0.875rem 1.75rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
  },
  assessmentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '1.5rem',
  },
  assessmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)',
    overflow: 'hidden',
    transition: 'all 0.2s',
    position: 'relative',
  },
  cardHeader: {
    padding: '1.5rem 1.5rem 1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1rem',
  },
  cardTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: '0 0 0.25rem 0',
    lineHeight: '1.4',
  },
  cardSubject: {
    fontSize: '0.875rem',
    color: '#2563EB',
    fontWeight: '600',
    margin: 0,
  },
  cardBody: {
    padding: '0 1.5rem 1rem',
  },
  cardDescription: {
    fontSize: '0.875rem',
    color: '#64748B',
    margin: '0 0 1rem 0',
    lineHeight: '1.6',
  },
  cardMeta: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '0.75rem',
    flexWrap: 'wrap',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
  },
  metaIcon: {
    fontSize: '0.95rem',
  },
  metaText: {
    fontSize: '0.875rem',
    color: '#475569',
  },
  cardTiming: {
    backgroundColor: '#F8FAFC',
    padding: '0.75rem',
    borderRadius: '6px',
    marginTop: '0.75rem',
  },
  timingLabel: {
    fontSize: '0.75rem',
    color: '#64748B',
    margin: '0 0 0.25rem 0',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  timingValue: {
    fontSize: '0.875rem',
    color: '#0F172A',
    fontWeight: '600',
    margin: 0,
  },
  cardFooter: {
    padding: '1rem 1.5rem',
    backgroundColor: '#F8FAFC',
    borderTop: '1px solid #E2E8F0',
    display: 'flex',
    gap: '0.75rem',
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    padding: '0.65rem 1rem',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  actionButtonSecondary: {
    backgroundColor: '#FFFFFF',
    color: '#2563EB',
    border: '1px solid #2563EB',
  },
  cardIdBadge: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    fontSize: '0.7rem',
    color: '#94A3B8',
    backgroundColor: '#F1F5F9',
    padding: '0.25rem 0.6rem',
    borderRadius: '4px',
    fontWeight: '600',
    letterSpacing: '0.3px',
  },
};

export default ProfessorDashboard;
