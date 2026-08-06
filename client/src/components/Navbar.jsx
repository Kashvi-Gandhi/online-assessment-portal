import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const [authState, setAuthState] = useState({ role: null, loggedIn: false });

  // Check professor OR admin auth state
  useEffect(() => {
    const checkAuth = () => {
      const professorAuth = sessionStorage.getItem('professorAuth');
      const adminAuth     = sessionStorage.getItem('adminAuth');

      if (adminAuth) {
        setAuthState({ role: 'admin', loggedIn: true });
      } else if (professorAuth) {
        setAuthState({ role: 'professor', loggedIn: true });
      } else {
        setAuthState({ role: null, loggedIn: false });
      }
    };

    checkAuth();
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('professorAuth');
    sessionStorage.removeItem('adminAuth');
    setAuthState({ role: null, loggedIn: false });
    navigate('/professor/login');
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        {/* Branding */}
        <Link to="/" style={styles.brand}>
          <span style={styles.brandIcon}>📝</span>
          QuizPulse
        </Link>

        {/* Navigation Links */}
        <div style={styles.navLinks}>
          <Link to="/student/start" style={styles.link}>
            Student Portal
          </Link>

          {/* Admin-specific links */}
          {authState.role === 'admin' && (
            <>
              <Link to="/admin/dashboard" style={styles.link}>
                Admin Dashboard
              </Link>
              <button onClick={handleLogout} style={styles.logoutButton}>
                Logout
              </button>
            </>
          )}

          {/* Professor-specific links */}
          {authState.role === 'professor' && (
            <>
              <Link to="/professor/dashboard" style={styles.link}>
                Dashboard
              </Link>
              <Link to="/professor/create" style={styles.link}>
                New Assessment
              </Link>
              <button onClick={handleLogout} style={styles.logoutButton}>
                Logout
              </button>
            </>
          )}

          {/* Not logged in — show login button */}
          {!authState.loggedIn && (
            <Link to="/professor/login" style={styles.professorLink}>
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #E2E8F0',
    padding: '0 1.5rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
  },
  container: {
    maxWidth: '1280px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: '64px',
  },
  brand: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#2563EB',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  brandIcon: {
    fontSize: '1.75rem',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  link: {
    color: '#475569',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: '500',
    padding: '0.5rem 0.875rem',
    borderRadius: '6px',
  },
  professorLink: {
    color: '#FFFFFF',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: '600',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    backgroundColor: '#2563EB',
  },
  logoutButton: {
    color: '#E11D48',
    backgroundColor: '#FFF1F2',
    border: '1px solid #FECDD3',
    fontSize: '0.875rem',
    fontWeight: '600',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    cursor: 'pointer',
  },
};

export default Navbar;
