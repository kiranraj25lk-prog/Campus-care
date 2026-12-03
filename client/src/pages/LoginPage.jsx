import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CampusCareLogo from '../components/CampusCareLogo';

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
    <div className="liquid-glass-card rounded-[32px] p-8 sm:p-10 flex flex-col justify-between">
      <div>
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {title}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-300/75">
            {subtitle}
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/15 border border-rose-400/35 flex items-start gap-2.5 text-xs text-rose-200 backdrop-blur-md">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5">
          <div className="glow-input-wrap">
            <div className="glow-input-inner px-5 py-2.5">
              <label className="block text-[11px] font-medium text-slate-400 leading-none mb-1">
                Email:
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
              />
            </div>
          </div>

          <div className="glow-input-wrap">
            <div className="glow-input-inner pl-5 pr-1.5 py-1.5 flex items-center gap-3">
              <div className="flex-1 py-1">
                <label className="block text-[11px] font-medium text-slate-400 leading-none mb-1">
                  Password:
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none tracking-wider"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                aria-label={`Sign in to ${title}`}
                className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-gradient-to-br from-sky-300 via-blue-500 to-indigo-600 text-white shadow-[0_0_24px_rgba(59,130,246,0.75)] hover:shadow-[0_0_32px_rgba(59,130,246,0.95)] hover:scale-105 transition-all disabled:opacity-50"
              >
                <ArrowRight className="w-5 h-5 stroke-[2.25]" />
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="mt-8 pt-6 border-t border-white/10 text-center">
        <Link
          to={signupTo}
          className="liquid-glass-btn inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold text-white"
        >
          <span>{signupLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 text-sky-300" />
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const roleFilter = searchParams.get('role'); // 'student' | 'staff' | 'warden' | null
  const showStudent = !roleFilter || roleFilter === 'student';
  const showWarden = !roleFilter || roleFilter === 'staff' || roleFilter === 'warden';
  const isSingleRole = (showStudent && !showWarden) || (!showStudent && showWarden);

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
    if (!studentEmail || !studentPassword) {
      setStudentError('Please enter both email and password.');
      return;
    }

    setStudentSubmitting(true);
    try {
      const data = await login(studentEmail, studentPassword);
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
    if (!wardenEmail || !wardenPassword) {
      setWardenError('Please enter both email and password.');
      return;
    }

    setWardenSubmitting(true);
    try {
      const data = await login(wardenEmail, wardenPassword);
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
    <div className="min-h-screen liquid-bg flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className={`${isSingleRole ? 'max-w-md' : 'max-w-4xl'} w-full mx-auto`}>
        <div className="flex flex-col items-center justify-center mb-10 gap-3">
          <Link to="/">
            <CampusCareLogo size="lg" />
          </Link>

          {user && (
            <Link
              to={user.role === 'admin' || user.role === 'staff' ? '/admin/dashboard' : '/student/dashboard'}
              className="liquid-glass-btn inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold text-sky-200"
            >
              <span>Continue to Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {/* Show both columns on landing, or only the selected role when ?role= is specified */}
        <div className={`grid grid-cols-1 ${isSingleRole ? '' : 'md:grid-cols-2'} gap-6 lg:gap-8`}>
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
      </div>
    </div>
  );
}
