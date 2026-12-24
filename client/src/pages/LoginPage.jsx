import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';

function RoleLoginCard({
  title,
  subtitle,
  email,
  setEmail,
  password,
  setPassword,
  onSubmit,
  submitting,
  error,
  signupLabel,
  signupTo
}) {
  return (
    <div className="pf-card pf-fade-up p-8 sm:p-10 flex flex-col justify-between">
      <div>
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
            {title}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            {subtitle}
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="space-y-5 relative z-10">
          <div className="glow-input-wrap">
            <div className="glow-input-inner px-5 py-2.5">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                Email:
              </label>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full bg-transparent text-base sm:text-sm text-white placeholder-[var(--text-muted)] outline-none"
              />
            </div>
          </div>

          <div className="glow-input-wrap">
            <div className="glow-input-inner px-5 py-2.5">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                Password:
              </label>
              <input
                type="password"
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full bg-transparent text-base sm:text-sm text-white placeholder-[var(--text-muted)] outline-none tracking-wider"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="pf-btn-primary relative z-10 touch-manipulation cursor-pointer w-full min-h-[48px] py-3 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{submitting ? 'Logging in...' : 'Login'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] text-center">
        <Link
          to={signupTo}
          className="pf-btn-ghost inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-medium"
        >
          <span>{signupLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const roleFilter = searchParams.get('role');
  const showStudent = !roleFilter || roleFilter === 'student';
  const showAdmin = !roleFilter || roleFilter === 'admin' || roleFilter === 'staff' || roleFilter === 'warden';

  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentSubmitting, setStudentSubmitting] = useState(false);
  const [studentError, setStudentError] = useState('');

  const [wardenEmail, setWardenEmail] = useState('');
  const [wardenPassword, setWardenPassword] = useState('');
  const [wardenSubmitting, setWardenSubmitting] = useState(false);
  const [wardenError, setWardenError] = useState('');

  const { user, login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setStudentError('');
    const trimmedEmail = studentEmail.trim();
    if (!trimmedEmail || !studentPassword) {
      setStudentError('Please enter both email and password.');
      return;
    }

    setStudentSubmitting(true);
    try {
      const data = await login(trimmedEmail, studentPassword);
      if (data.user.role === 'admin') {
        await logout();
        setStudentError('This is an Admin account. Please use the Admin Login portal below.');
        return;
      }
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      navigate('/student/dashboard');
    } catch (err) {
      setStudentError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setStudentSubmitting(false);
    }
  };

  const handleWardenSubmit = async (e) => {
    e.preventDefault();
    setWardenError('');
    const trimmedEmail = wardenEmail.trim();
    if (!trimmedEmail || !wardenPassword) {
      setWardenError('Please enter both email and password.');
      return;
    }

    setWardenSubmitting(true);
    try {
      const data = await login(trimmedEmail, wardenPassword);
      if (data.user.role !== 'admin') {
        await logout();
        setWardenError(
          `This account (${data.user.email}) has role "student" in Supabase. Run: UPDATE public.profiles SET role = 'admin' WHERE id = '${data.user.id}'; in Supabase SQL Editor.`
        );
        return;
      }
      showToast(`Welcome back, Admin ${data.user.name}!`, 'success');
      navigate('/admin/dashboard');
    } catch (err) {
      setWardenError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setWardenSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen portfolite-wave-bg flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col items-center justify-center">
        {user && (
          <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={user.role === 'admin' || user.role === 'staff' ? '/admin/dashboard' : '/student/dashboard'}
              className="pf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium"
            >
              <span>
                Continue to {user.role === 'admin' || user.role === 'staff' ? 'Admin' : 'Student'} Dashboard ({user.email})
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={logout}
              className="pf-btn-ghost px-4 py-2.5 text-xs font-medium"
            >
              Sign Out / Switch Account
            </button>
          </div>
        )}

        {/* Centered Vertical Stack: Student Login on top, Admin Login below it */}
        <div className="max-w-md w-full mx-auto flex flex-col gap-6">
          {showStudent && (
            <RoleLoginCard
              title="Student Login"
              subtitle="Sign in to your student account"
              email={studentEmail}
              setEmail={setStudentEmail}
              password={studentPassword}
              setPassword={setStudentPassword}
              onSubmit={handleStudentSubmit}
              submitting={studentSubmitting}
              error={studentError}
              signupLabel="Student Sign Up"
              signupTo="/register?role=student"
            />
          )}

          {showAdmin && (
            <RoleLoginCard
              title="Admin Login"
              subtitle="Sign in to your admin account"
              email={wardenEmail}
              setEmail={setWardenEmail}
              password={wardenPassword}
              setPassword={setWardenPassword}
              onSubmit={handleWardenSubmit}
              submitting={wardenSubmitting}
              error={wardenError}
              signupLabel="Admin Sign Up"
              signupTo="/register?role=admin"
            />
          )}
        </div>
      </main>
    </div>
  );
}
