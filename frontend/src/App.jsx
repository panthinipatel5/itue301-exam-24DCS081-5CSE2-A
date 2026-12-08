import React, { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import { useAuth } from './context/AuthContext';
import { get_role_home } from './utils/roleHome';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));
const LazyAdminPanel = lazy(() => import('./pages/AdminPanel'));

export default function App() {
  const { role, token } = useAuth();
  const home_path = get_role_home(role);
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={
          token && home_path !== '/'
            ? <Navigate to={home_path} replace />
            : <LoginPage />
        } />
        <Route path="/book" element={<ProtectedRoute allowed_roles={['customer']}><BookParcelPage /></ProtectedRoute>} />
        <Route path="/my-parcels" element={<ProtectedRoute allowed_roles={['customer']}><MyParcelsPage /></ProtectedRoute>} />
        <Route path="/agent" element={
          <ProtectedRoute allowed_roles={['agent']}>
            <Suspense fallback={<p className="page loading">Loading agent tools…</p>}>
              <AgentPanel />
            </Suspense>
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute allowed_roles={['admin']}>
            <Suspense fallback={<p className="page loading">Loading admin tools…</p>}>
              <LazyAdminPanel />
            </Suspense>
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to={home_path} replace />} />
      </Routes>
    </>
  );
}

