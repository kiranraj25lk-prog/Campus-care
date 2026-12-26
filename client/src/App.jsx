import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { isSupabaseConfigured } from './lib/supabase';

// Portal Login & Signup Pages
import StudentLoginPage from './pages/StudentLoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import StudentSignupPage from './pages/StudentSignupPage';
import AdminSignupPage from './pages/AdminSignupPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import NewComplaintPage from './pages/student/NewComplaintPage';
import MyComplaintsPage from './pages/student/MyComplaintsPage';
import StudentProfilePage from './pages/student/StudentProfilePage';
import ChangePasswordPage from './pages/student/ChangePasswordPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AllComplaintsPage from './pages/admin/AllComplaintsPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';
import DepartmentsPage from './pages/admin/DepartmentsPage';
import ManageStudentsPage from './pages/admin/ManageStudentsPage';
import UsersPage from './pages/admin/UsersPage';
import ReportsPage from './pages/admin/ReportsPage';

import ChatbotWidget from './components/ChatbotWidget';
import CommandPalette from './components/CommandPalette';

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

function RoleRoute({ children, role, allowPasswordChange = false }) {
  const { user, loading } = useAuth();
  const requiredRole = String(role).trim().toLowerCase();
  const loginFallback = requiredRole === 'admin' ? '/admin/login' : '/student/login';

  if (loading) {
    return <AuthSpinner />;
  }

  if (!user || !user.role) {
    return <Navigate to={loginFallback} replace />;
  }

  const userRole = String(user.role).trim().toLowerCase();
  if (userRole !== requiredRole) {
    return (
      <Navigate
        to={userRole === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
        replace
      />
    );
  }

  if (userRole === 'student' && user.must_change_password && !allowPasswordChange) {
    return <Navigate to="/student/change-password" replace />;
  }

  return children;
}

function RoleHomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <AuthSpinner />;
  if (!user || !user.role) return <Navigate to="/student/login" replace />;
  if (user.role === 'student' && user.must_change_password) {
    return <Navigate to="/student/change-password" replace />;
  }
  return (
    <Navigate
      to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
      replace
    />
  );
}

function LegacyLoginRedirect() {
  const [searchParams] = useSearchParams();
  const { user, loading } = useAuth();
  if (loading) return <AuthSpinner />;
  if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === 'student') return <Navigate to="/student/dashboard" replace />;
  const roleParam = String(searchParams.get('role') || '').toLowerCase();
  if (roleParam === 'admin' || roleParam === 'staff' || roleParam === 'warden') {
    return <Navigate to="/admin/login" replace />;
  }
  return <Navigate to="/student/login" replace />;
}

function PortalLoginGuard({ portal, children }) {
  const { user, loading } = useAuth();
  if (loading) return <AuthSpinner />;
  if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === 'student') {
    return <Navigate to={user.must_change_password ? '/student/change-password' : '/student/dashboard'} replace />;
  }
  return children;
}

export default function App() {
  if (!isSupabaseConfigured) {
    return (
      <ThemeProvider>
        <div className="min-h-screen flex items-center justify-center portfolite-wave-bg px-4 text-[var(--text-primary)]">
          <div className="pf-card max-w-md w-full p-8 text-center space-y-4">
            <h1 className="text-xl font-medium tracking-tight">Supabase URL Missing</h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Add <code className="px-1.5 py-0.5 rounded bg-white/10 text-xs">VITE_SUPABASE_URL</code> and{' '}
              <code className="px-1.5 py-0.5 rounded bg-white/10 text-xs">VITE_SUPABASE_PUBLISHABLE_KEY</code> in Vercel Project Settings.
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
              {/* Separate Portal Login Routes */}
              <Route path="/" element={<RoleHomeRedirect />} />
              <Route path="/dashboard" element={<RoleHomeRedirect />} />
              <Route path="/login" element={<LegacyLoginRedirect />} />
              <Route path="/register" element={<Navigate to="/student/login" replace />} />
              <Route
                path="/student/login"
                element={<PortalLoginGuard portal="student"><StudentLoginPage /></PortalLoginGuard>}
              />
              <Route
                path="/student/signup"
                element={<PortalLoginGuard portal="student"><StudentSignupPage /></PortalLoginGuard>}
              />
              <Route
                path="/admin/login"
                element={<PortalLoginGuard portal="admin"><AdminLoginPage /></PortalLoginGuard>}
              />
              <Route
                path="/admin/signup"
                element={<PortalLoginGuard portal="admin"><AdminSignupPage /></PortalLoginGuard>}
              />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />

              {/* Student Portal */}
              <Route
                path="/student"
                element={<RoleRoute role="student"><Navigate to="/student/dashboard" replace /></RoleRoute>}
              />
              <Route
                path="/student/change-password"
                element={<RoleRoute role="student" allowPasswordChange><ChangePasswordPage /></RoleRoute>}
              />
              <Route
                path="/student/dashboard"
                element={<RoleRoute role="student"><StudentDashboard /></RoleRoute>}
              />
              <Route
                path="/student/new-complaint"
                element={<RoleRoute role="student"><NewComplaintPage /></RoleRoute>}
              />
              <Route
                path="/student/complaints"
                element={<RoleRoute role="student"><MyComplaintsPage /></RoleRoute>}
              />
              <Route
                path="/student/profile"
                element={<RoleRoute role="student"><StudentProfilePage /></RoleRoute>}
              />

              {/* Admin Portal */}
              <Route
                path="/admin"
                element={<RoleRoute role="admin"><Navigate to="/admin/dashboard" replace /></RoleRoute>}
              />
              <Route
                path="/admin/dashboard"
                element={<RoleRoute role="admin"><AdminDashboard /></RoleRoute>}
              />
              <Route
                path="/admin/complaints"
                element={<RoleRoute role="admin"><AllComplaintsPage /></RoleRoute>}
              />
              <Route
                path="/admin/analytics"
                element={<RoleRoute role="admin"><AnalyticsPage /></RoleRoute>}
              />
              <Route
                path="/admin/departments"
                element={<RoleRoute role="admin"><DepartmentsPage /></RoleRoute>}
              />
              <Route
                path="/admin/students"
                element={<RoleRoute role="admin"><ManageStudentsPage /></RoleRoute>}
              />
              <Route
                path="/admin/users"
                element={<RoleRoute role="admin"><UsersPage /></RoleRoute>}
              />
              <Route
                path="/admin/reports"
                element={<RoleRoute role="admin"><ReportsPage /></RoleRoute>}
              />

              {/* Catch-all Fallback */}
              <Route path="*" element={<RoleHomeRedirect />} />
            </Routes>
            <ChatbotWidget />
            <CommandPalette />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
