import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { isSupabaseConfigured } from './lib/supabase';

// Pages
import LandingPage from './pages/LandingPage';
import ChatbotWidget from './components/ChatbotWidget';
import CommandPalette from './components/CommandPalette';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import NewComplaintPage from './pages/student/NewComplaintPage';
import MyComplaintsPage from './pages/student/MyComplaintsPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AllComplaintsPage from './pages/admin/AllComplaintsPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';
import DepartmentsPage from './pages/admin/DepartmentsPage';
import UsersPage from './pages/admin/UsersPage';
import ReportsPage from './pages/admin/ReportsPage';

function AuthSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center portfolite-wave-bg text-xs font-medium text-[var(--text-secondary)]">
      <div className="pf-badge px-4 py-2">
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
        <span>Verifying authorization...</span>
      </div>
    </div>
  );
}

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <AuthSpinner />;
  }

  if (!user || !user.role) {
    return <Navigate to="/login" replace />;
  }

  if (role) {
    const userRole = String(user.role).trim().toLowerCase();
    const requiredRole = String(role).trim().toLowerCase();
    if (userRole !== requiredRole) {
      return (
        <Navigate
          to={userRole === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
          replace
        />
      );
    }
  }

  return children;
}

function RoleHomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <AuthSpinner />;
  if (!user || !user.role) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
      replace
    />
  );
}

function PublicAuthRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <AuthSpinner />;
  if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === 'student') return <Navigate to="/student/dashboard" replace />;
  return children;
}

export default function App() {
  if (!isSupabaseConfigured) {
    return (
      <ThemeProvider>
        <div className="min-h-screen flex items-center justify-center portfolite-wave-bg px-4 text-[var(--text-primary)]">
          <div className="pf-card max-w-md w-full p-8 text-center space-y-4">
            <div className="pf-badge mx-auto w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Configuration Required
            </div>
            <h1 className="text-xl font-medium tracking-tight">Supabase URL Missing</h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              This deployment was built without <code className="px-1.5 py-0.5 rounded bg-white/10 text-xs">VITE_SUPABASE_URL</code>.
              Add <code className="px-1.5 py-0.5 rounded bg-white/10 text-xs">VITE_SUPABASE_URL</code> and{' '}
              <code className="px-1.5 py-0.5 rounded bg-white/10 text-xs">VITE_SUPABASE_PUBLISHABLE_KEY</code> in your
              Vercel Project Settings → Environment Variables, then redeploy.
            </p>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<PublicAuthRoute><LandingPage /></PublicAuthRoute>} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/student/login" element={<LoginPage defaultPortal="student" />} />
              <Route path="/admin/login" element={<LoginPage defaultPortal="admin" />} />
              <Route path="/dashboard" element={<RoleHomeRedirect />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />

              {/* Student Protected Routes */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute role="student">
                    <Navigate to="/student/dashboard" replace />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/dashboard"
                element={
                  <ProtectedRoute role="student">
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/new-complaint"
                element={
                  <ProtectedRoute role="student">
                    <NewComplaintPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/complaints"
                element={
                  <ProtectedRoute role="student">
                    <MyComplaintsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/profile"
                element={
                  <ProtectedRoute role="student">
                    <StudentProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Admin / Staff Protected Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute role="admin">
                    <Navigate to="/admin/dashboard" replace />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute role="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/complaints"
                element={
                  <ProtectedRoute role="admin">
                    <AllComplaintsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <ProtectedRoute role="admin">
                    <AnalyticsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/departments"
                element={
                  <ProtectedRoute role="admin">
                    <DepartmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute role="admin">
                    <UsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute role="admin">
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ChatbotWidget />
            <CommandPalette />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
