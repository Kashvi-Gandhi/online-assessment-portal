import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import ParticipantStart from './pages/ParticipantStart';
import TakeSurvey from './pages/TakeSurvey';
import ProfessorLogin from './pages/ProfessorLogin';
import ProfessorDashboard from './pages/ProfessorDashboard';
import CreateSurvey from './pages/CreateSurvey';
import AddQuestions from './pages/AddQuestions';
import SurveyAnalytics from './pages/SurveyAnalytics';
import AdminDashboard from './pages/AdminDashboard';

// Home landing page component
const HomePage = () => (
  <div style={homeStyles.container}>
    <div style={homeStyles.hero}>
      <h1 style={homeStyles.heroTitle}>Welcome to SurveyPulse</h1>
      <p style={homeStyles.heroSubtitle}>
        A modern survey platform for collecting participant feedback and insights.
      </p>
      <div style={homeStyles.portalGrid}>
        <a href="/participant/start" style={homeStyles.portalCard}>
          <span style={homeStyles.portalIcon}>📝</span>
          <h2 style={homeStyles.portalTitle}>Participant Portal</h2>
          <p style={homeStyles.portalDesc}>
            Enter your details and share feedback for your assigned survey.
          </p>
          <span style={homeStyles.portalLink}>Take a Survey →</span>
        </a>

        <a href="/professor/login" style={{ ...homeStyles.portalCard, ...homeStyles.portalCardAlt }}>
          <span style={homeStyles.portalIcon}>🖊️</span>
          <h2 style={homeStyles.portalTitle}>Creator Portal</h2>
          <p style={homeStyles.portalDesc}>
            Sign in to create surveys, add questions, and review feedback analytics.
          </p>
          <span style={{ ...homeStyles.portalLink, ...homeStyles.portalLinkAlt }}>
            Sign In →
          </span>
        </a>
      </div>
    </div>
  </div>
);

const homeStyles = {
  container: {
    minHeight: 'calc(100vh - 64px)',
    backgroundColor: '#F8FAFC',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  hero: {
    textAlign: 'center',
    maxWidth: '900px',
  },
  heroTitle: {
    fontSize: '3rem',
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: '1rem',
    letterSpacing: '-0.5px',
  },
  heroSubtitle: {
    fontSize: '1.25rem',
    color: '#64748B',
    marginBottom: '3rem',
    lineHeight: '1.8',
  },
  portalGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
    textAlign: 'left',
  },
  portalCard: {
    backgroundColor: '#FFFFFF',
    border: '2px solid #E2E8F0',
    borderRadius: '16px',
    padding: '2.5rem',
    textDecoration: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    transition: 'all 0.2s',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
  },
  portalCardAlt: {
    borderColor: '#DBEAFE',
    backgroundColor: '#EFF6FF',
  },
  portalIcon: {
    fontSize: '3rem',
  },
  portalTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#0F172A',
  },
  portalDesc: {
    fontSize: '1rem',
    color: '#64748B',
    lineHeight: '1.6',
    flex: 1,
  },
  portalLink: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#059669',
  },
  portalLinkAlt: {
    color: '#2563EB',
  },
};

const App = () => {
  return (
    <Router>
      <Navbar />
      <Routes>
        {/* Home */}
        <Route path="/" element={<HomePage />} />

        <Route path="/participant/start" element={<ParticipantStart />} />
        <Route path="/participant/survey/:assessmentId" element={<TakeSurvey />} />

        {/* Professor Authentication */}
        <Route path="/professor/login" element={<ProfessorLogin />} />

        {/* Protected Professor Routes */}
        <Route
          path="/professor/dashboard"
          element={
            <ProtectedRoute>
              <ProfessorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/professor/create"
          element={
            <ProtectedRoute>
              <CreateSurvey />
            </ProtectedRoute>
          }
        />
        <Route
          path="/professor/questions/:assessmentId"
          element={
            <ProtectedRoute>
              <AddQuestions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/professor/results/:assessmentId"
          element={
            <ProtectedRoute>
              <SurveyAnalytics />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        {/* Fallback — redirect unknown routes to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
