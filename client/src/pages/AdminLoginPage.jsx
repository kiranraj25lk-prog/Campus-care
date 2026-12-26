import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';

export default function AdminLoginPage() {
  const [gmail, setGmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { loginAdminWithGmail } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = gmail.trim().toLowerCase();
    if (!/^[^\s@]+@gmail\.com$/.test(normalizedEmail)) {
      setError('Please enter a valid @gmail.com address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const { user } = await loginAdminWithGmail(normalizedEmail, password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'This account does not have administrator access.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen portfolite-wave-bg flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10 flex flex-col items-center justify-center">
        <div className="max-w-md w-full pf-card pf-fade-up p-8 sm:p-10 border-amber-400/30">
          <div className="text-center mb-8">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-amber-300">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <span className="pf-badge px-3 py-0.5 text-[10px] uppercase tracking-wider text-amber-300 border-amber-400/30 mb-2 inline-block">
              CampusCare Administration Console
            </span>
            <h1 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
              Administrator Login
            </h1>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
              Authorized staff access using your registered Gmail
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
                <label htmlFor="admin-gmail" className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                  Gmail:
                </label>
                <input
                  id="admin-gmail"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={gmail}
                  onChange={(e) => setGmail(e.target.value)}
                  placeholder="admin@gmail.com"
                  required
                  className="w-full bg-transparent text-base sm:text-sm text-white placeholder-[var(--text-muted)] outline-none"
                />
              </div>
            </div>

            <div className="glow-input-wrap">
              <div className="glow-input-inner px-5 py-2.5 flex items-center gap-2">
                <div className="flex-1">
                  <label htmlFor="admin-password" className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                    Password:
                  </label>
                  <input
                    id="admin-password"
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
              <span>{submitting ? 'Authenticating...' : 'Login'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-[var(--border-subtle)] text-center space-y-3">
            <div>
              <Link
                to="/admin/signup"
                className="pf-btn-ghost inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-medium"
              >
                <span>Admin Sign Up</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div>
              <Link to="/student/login" className="text-xs text-[var(--text-muted)] hover:text-white transition">
                Student? Go to student login
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
