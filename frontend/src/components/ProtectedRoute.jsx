import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { get_role_home } from '../utils/roleHome';

export default function ProtectedRoute({ children, allowed_roles = [] }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (allowed_roles.length && !allowed_roles.includes(role)) {
    return <Navigate to={get_role_home(role)} replace />;
  }
  return children;
}

