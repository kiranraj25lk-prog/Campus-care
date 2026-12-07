import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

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
  const showWarden = !roleFilter || roleFilter === 'staff' || roleFilter === 'warden';

  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentSubmitting, setStudentSubmitting] = useState(false);
  const [studentError, setStudentError] = useState('');

  const [wardenEmail, setWardenEmail] = useState('');
  const [wardenPassword, setWardenPassword] = useState('');
  const [wardenSubmitting, setWardenSubmitting] = useState(false);
  const [wardenError, setWardenError] = useState('');

  const { user, login } = useAuth();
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
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      if (data.user.role === 'admin' || data.user.role === 'staff') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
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
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      if (data.user.role === 'admin' || data.user.role === 'staff') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err) {
      setWardenError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setWardenSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen portfolite-wave-bg flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col items-center justify-center">
        {/* Centered Hero Heading + Pill Badge */}
        <div className="text-center max-w-2xl mx-auto mb-10 pf-fade-up">
          <div className="pf-badge px-3.5 py-1.5 text-xs mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span>CampusCare Grievance Portal</span>
          </div>

          <h1
            className="font-light text-white tracking-[-0.03em] leading-[1.05]"
            style={{ fontSize: 'clamp(40px, 5.5vw, 72px)' }}
          >
            Accountable Campus Resolution
          </h1>

          <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            Sign in to lodge, track, and resolve campus complaints with automated routing and 3-day escalation.
          </p>

          {user && (
            <div className="mt-6">
              <Link
                to={user.role === 'admin' || user.role === 'staff' ? '/admin/dashboard' : '/student/dashboard'}
                className="pf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium"
              >
                <span>Continue to Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Centered Vertical Stack: Student Login on top, Warden Login below it */}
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

          {showWarden && (
            <RoleLoginCard
              title="Warden Login"
              subtitle="Sign in to your warden account"
              email={wardenEmail}
              setEmail={setWardenEmail}
              password={wardenPassword}
              setPassword={setWardenPassword}
              onSubmit={handleWardenSubmit}
              submitting={wardenSubmitting}
              error={wardenError}
              signupLabel="Warden Sign Up"
              signupTo="/register?role=staff"
            />
          )}
        </div>

        {/* Muted Division Strip */}
        <div className="mt-14 pt-8 border-t border-[var(--border-subtle)] w-full max-w-3xl flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-[var(--text-muted)] tracking-wide">
          <span>Hostel Affairs</span>
          <span>IT &amp; Network</span>
          <span>Infrastructure</span>
          <span>Academic Cell</span>
          <span>Grievance Desk</span>
        </div>
      </main>

      <Footer />
    </div>
  );
}
