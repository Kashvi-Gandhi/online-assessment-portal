import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * AdminProtectedRoute wrapper component
 * Checks if admin is authenticated before allowing access
 * Redirects to login page if not authenticated
 */
const AdminProtectedRoute = ({ children }) => {
  const isAuthenticated = () => {
    const authData = sessionStorage.getItem('adminAuth');
    if (!authData) return false;

    try {
      const admin = JSON.parse(authData);
      return admin.authenticated === true && admin.token;
    } catch {
      return false;
    }
  };

  return isAuthenticated() ? children : <Navigate to="/professor/login" replace />;
};

export default AdminProtectedRoute;
