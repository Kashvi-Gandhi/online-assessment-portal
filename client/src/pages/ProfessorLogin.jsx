import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../services/api';

const ProfessorLogin = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ login_id: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (sessionStorage.getItem('professorAuth')) navigate('/professor/dashboard');
    if (sessionStorage.getItem('adminAuth'))     navigate('/admin/dashboard');
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.login_id.trim()) {
      setError('Please enter a login ID');
      return;
    }

    // ── DEV BYPASS ─────────────────────────────────────────────────────────────
    // Authentication is disabled for UI development.
    // Role is determined by whether the login_id starts with "admin" (case-insensitive).
    // Any credentials are accepted — no password check, no backend call.
    // TODO: Remove this block and restore the real loginUser() API call below
    //       when the database is ready.
    // ───────────────────────────────────────────────────────────────────────────
    const isAdmin = formData.login_id.toLowerCase().startsWith('admin');
    const role    = isAdmin ? 'admin' : 'professor';

    // Use a fake token so the JWT interceptor in api.js still sends an
    // Authorization header (backend middleware is also bypassed — see authMiddleware.js)
    const mockToken  = 'dev-bypass-token';
    const mockUserId = '00000000-0000-0000-0000-000000000001';

    if (role === 'admin') {
      sessionStorage.setItem('adminAuth', JSON.stringify({
        token:         mockToken,
        user_id:       mockUserId,
        login_id:      formData.login_id,
        full_name:     formData.login_id,
        authenticated: true,
      }));
      navigate('/admin/dashboard');
    } else {
      sessionStorage.setItem('professorAuth', JSON.stringify({
        token:         mockToken,
        user_id:       mockUserId,
        professor_id:  mockUserId,
        login_id:      formData.login_id,
        full_name:     formData.login_id,
        authenticated: true,
      }));
      navigate('/professor/dashboard');
    }

    // ── REAL AUTH (restore when DB is ready) ───────────────────────────────────
    // setSubmitting(true);
    // setError('');
    // try {
    //   const response = await loginUser({ login_id: formData.login_id, password: formData.password });
    //   const { role, token, user_id, login_id, full_name } = response.data;
    //   const authPayload = JSON.stringify({ token, user_id, login_id, full_name, authenticated: true });
    //   if (role === 'admin') {
    //     sessionStorage.setItem('adminAuth', authPayload);
    //     navigate('/admin/dashboard');
    //   } else if (role === 'professor') {
    //     sessionStorage.setItem('professorAuth', JSON.stringify({ ...JSON.parse(authPayload), professor_id: user_id }));
    //     navigate('/professor/dashboard');
    //   } else {
    //     setError('Unknown account type. Contact your administrator.');
    //   }
    // } catch (err) {
    //   const msg = err.response?.data?.message;
    //   setError(err.response?.status === 401 ? msg || 'Invalid credentials' : 'Login failed. Please try again.');
    // } finally {
    //   setSubmitting(false);
    // }
    // ───────────────────────────────────────────────────────────────────────────
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.icon}>🔐</div>
          <h1 style={styles.title}>Portal Sign In</h1>
          <p style={styles.subtitle}>
            Professors and administrators sign in here
          </p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Global error banner */}
          {error && (
            <div style={styles.errorBanner}>
              ⚠️ {error}
            </div>
          )}

          <div style={styles.formGroup}>
            <label style={styles.label}>Login ID</label>
            <input
              type="text"
              name="login_id"
              value={formData.login_id}
              onChange={handleChange}
              style={styles.input}
              placeholder="Your login ID"
              autoComplete="username"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              style={styles.input}
              placeholder="Your password"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={submitting ? { ...styles.submitButton, ...styles.submitButtonDisabled } : styles.submitButton}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={styles.hint}>
          🛠️ Dev mode: any credentials work. Login ID starting with "admin" → Admin Dashboard. Anything else → Professor Dashboard.
        </p>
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
    maxWidth: '440px',
    width: '100%',
    padding: '2.5rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  icon: {
    fontSize: '3rem',
    marginBottom: '0.75rem',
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
    gap: '1.25rem',
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    border: '1px solid #FECACA',
    color: '#991B1B',
    padding: '0.875rem 1rem',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: '500',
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
    fontFamily: 'inherit',
  },
  submitButton: {
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    padding: '0.875rem',
    fontSize: '1rem',
    fontWeight: '600',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginTop: '0.5rem',
  },
  submitButtonDisabled: {
    backgroundColor: '#94A3B8',
    cursor: 'not-allowed',
  },
  hint: {
    marginTop: '1.5rem',
    paddingTop: '1.5rem',
    borderTop: '1px solid #E2E8F0',
    fontSize: '0.8rem',
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: '1.6',
  },
};

export default ProfessorLogin;
