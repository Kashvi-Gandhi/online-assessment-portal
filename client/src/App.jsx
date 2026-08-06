import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import StudentStart from './pages/StudentStart';
import TakeExam from './pages/TakeExam';
import ProfessorLogin from './pages/ProfessorLogin';
import ProfessorDashboard from './pages/ProfessorDashboard';
import CreateAssessment from './pages/CreateAssessment';
import AddQuestions from './pages/AddQuestions';
import ResultsView from './pages/ResultsView';
import AdminDashboard from './pages/AdminDashboard';

// Home landing page component
const HomePage = () => (
  <div style={homeStyles.container}>
    <div style={homeStyles.hero}>
      <h1 style={homeStyles.heroTitle}>Welcome to QuizPulse</h1>
      <p style={homeStyles.heroSubtitle}>
        A clean and powerful online assessment system for students and professors.
      </p>
      <div style={homeStyles.portalGrid}>
        {/* Student Portal Card */}
        <a href="/student/start" style={homeStyles.portalCard}>
          <span style={homeStyles.portalIcon}>🎓</span>
          <h2 style={homeStyles.portalTitle}>Student Portal</h2>
          <p style={homeStyles.portalDesc}>
            Enter your details and start your assigned assessment.
          </p>
          <span style={homeStyles.portalLink}>Take an Exam →</span>
        </a>

        {/* Professor Portal Card */}
        <a href="/professor/login" style={{ ...homeStyles.portalCard, ...homeStyles.portalCardAlt }}>
          <span style={homeStyles.portalIcon}>🖊️</span>
          <h2 style={homeStyles.portalTitle}>Professor Portal</h2>
          <p style={homeStyles.portalDesc}>
            Sign in to create assessments, add questions, and view student results.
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

        {/* Student Routes */}
        <Route path="/student/start" element={<StudentStart />} />
        <Route path="/student/exam/:assessmentId" element={<TakeExam />} />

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
              <CreateAssessment />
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
              <ResultsView />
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
