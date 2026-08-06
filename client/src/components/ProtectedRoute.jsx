import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * ProtectedRoute wrapper component
 * Checks if professor is authenticated before allowing access
 * Redirects to login page if not authenticated
 */
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = () => {
    const authData = sessionStorage.getItem('professorAuth');
    if (!authData) return false;

    try {
      const professor = JSON.parse(authData);
      return professor.authenticated === true;
    } catch {
      return false;
    }
  };

  return isAuthenticated() ? children : <Navigate to="/professor/login" replace />;
};

export default ProtectedRoute;
