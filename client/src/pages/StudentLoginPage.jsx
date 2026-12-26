import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Eye, EyeOff, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';

const VTU_USN_REGEX = /^[0-9][A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/;

export default function StudentLoginPage() {
  const [usn, setUsn] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { loginStudentWithUsn } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const raw = usn.trim();
    const isEmail = raw.includes('@');
    const normalizedId = isEmail ? raw.toLowerCase() : raw.toUpperCase();
    setUsn(normalizedId);

    if (!isEmail && !VTU_USN_REGEX.test(normalizedId)) {
      setError('Enter a valid VTU USN (e.g. 4YG24CS086) or your student email.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const { user } = await loginStudentWithUsn(normalizedId, password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      if (user.must_change_password) {
        navigate('/student/change-password', { replace: true });
      } else {
        navigate('/student/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid USN or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen portfolite-wave-bg flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10 flex flex-col items-center justify-center">
        <div className="max-w-md w-full pf-card pf-fade-up p-8 sm:p-10 border-cyan-400/25">
          <div className="text-center mb-8">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="pf-badge px-3 py-0.5 text-[10px] uppercase tracking-wider text-cyan-300 border-cyan-400/30 mb-2 inline-block">
              CampusCare Student Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
              Student Login
            </h1>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
              Sign in with your University Seat Number (USN)
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="glow-input-wrap">
              <div className="glow-input-inner px-5 py-2.5">
                <label htmlFor="student-usn" className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                  USN or Email:
                </label>
                <input
                  id="student-usn"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={usn}
                  onChange={(e) => setUsn(e.target.value)}
                  placeholder="4YG24CS086 or email"
                  required
                  className="w-full bg-transparent text-base sm:text-sm text-white placeholder-[var(--text-muted)] outline-none"
                />
              </div>
            </div>

            <div className="glow-input-wrap">
              <div className="glow-input-inner px-5 py-2.5 flex items-center gap-2">
                <div className="flex-1">
                  <label htmlFor="student-password" className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                    Password:
                  </label>
                  <input
                    id="student-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full bg-transparent text-base sm:text-sm text-white placeholder-[var(--text-muted)] outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="p-1.5 text-[var(--text-muted)] hover:text-white transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="pf-btn-primary w-full min-h-[48px] py-3 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{submitting ? 'Logging in...' : 'Login'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-[var(--border-subtle)] text-center space-y-3">
            <div>
              <Link
                to="/student/signup"
                className="pf-btn-ghost inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-medium"
              >
                <span>Student Sign Up</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div>
              <Link to="/admin/login" className="text-xs text-[var(--text-muted)] hover:text-white transition">
                Admin? Go to admin login
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
