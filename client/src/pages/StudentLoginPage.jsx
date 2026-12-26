import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Eye, EyeOff, GraduationCap, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';

const VTU_USN_REGEX = /^[0-9][A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/;

export default function StudentLoginPage() {
  // Student mode: 'login' | 'signup'
  const [studentMode, setStudentMode] = useState('login');
  const [usn, setUsn] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [studentSubmitting, setStudentSubmitting] = useState(false);
  const [studentError, setStudentError] = useState('');

  // Student signup fields: Name, USN, Email, Set Password
  const [signupForm, setSignupForm] = useState({
    name: '',
    usn: '',
    email: '',
    password: ''
  });

  // Admin login state (Login only)
  const [adminGmail, setAdminGmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminSubmitting, setAdminSubmitting] = useState(false);
  const [adminError, setAdminError] = useState('');

  const { loginStudentWithUsn, registerStudent, loginAdminWithGmail } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleStudentLogin = async (e) => {
    e.preventDefault();
    setStudentError('');

    const normalizedUsn = usn.trim().toUpperCase();
    setUsn(normalizedUsn);

    if (!VTU_USN_REGEX.test(normalizedUsn)) {
      setStudentError('Enter a valid VTU USN (e.g. 4YG24CS086).');
      return;
    }
    if (!password) {
      setStudentError('Please enter your password.');
      return;
    }

    setStudentSubmitting(true);
    try {
      const { user } = await loginStudentWithUsn(normalizedUsn, password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      if (user.must_change_password) {
        navigate('/student/change-password', { replace: true });
      } else {
        navigate('/student/dashboard', { replace: true });
      }
    } catch (err) {
      setStudentError(err.message || 'Invalid USN or password.');
    } finally {
      setStudentSubmitting(false);
    }
  };

  const handleStudentSignup = async (e) => {
    e.preventDefault();
    setStudentError('');

    const normalizedUsn = signupForm.usn.trim().toUpperCase();
    if (!signupForm.name.trim() || !signupForm.email.trim() || !signupForm.password) {
      setStudentError('Please fill in Name, USN, Email, and Set Password.');
      return;
    }
    if (!VTU_USN_REGEX.test(normalizedUsn)) {
      setStudentError('Enter a valid VTU USN (e.g. 4YG24CS086).');
      return;
    }
    if (signupForm.password.length < 6) {
      setStudentError('Password must be at least 6 characters.');
      return;
    }

    setStudentSubmitting(true);
    try {
      const res = await registerStudent({
        name: signupForm.name.trim(),
        usn: normalizedUsn,
        email: signupForm.email.trim().toLowerCase(),
        password: signupForm.password
      });
      if (res.session) {
        showToast('Student account created!', 'success');
        navigate('/student/dashboard', { replace: true });
      } else {
        showToast('Student account created! Please sign in with your USN.', 'success');
        setStudentMode('login');
        setUsn(normalizedUsn);
      }
    } catch (err) {
      setStudentError(err.message || 'Student sign up failed.');
    } finally {
      setStudentSubmitting(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError('');

    const normalizedEmail = adminGmail.trim().toLowerCase();
    if (!/^[^\s@]+@gmail\.com$/.test(normalizedEmail)) {
      setAdminError('Please enter a valid @gmail.com address.');
      return;
    }
    if (!adminPassword) {
      setAdminError('Please enter your password.');
      return;
    }

    setAdminSubmitting(true);
    try {
      const { user } = await loginAdminWithGmail(normalizedEmail, adminPassword);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setAdminError(err.message || 'This account does not have administrator access.');
    } finally {
      setAdminSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen portfolite-wave-bg flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col items-center justify-center gap-6">
        {/* 1. STUDENT LOGIN / SIGN UP PORTAL */}
        <div className="max-w-md w-full pf-card pf-fade-up p-8 sm:p-10 border-cyan-400/25">
          <div className="text-center mb-6">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="pf-badge px-3 py-0.5 text-[10px] uppercase tracking-wider text-cyan-300 border-cyan-400/30 mb-2 inline-block">
              CampusCare Student Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
              {studentMode === 'login' ? 'Student Login' : 'Student Sign Up'}
            </h1>
          </div>

          <div className="mb-6 flex rounded-full p-1 bg-white/[0.04] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                setStudentMode('login');
                setStudentError('');
              }}
              className={`flex-1 py-2 rounded-full text-xs font-medium transition ${
                studentMode === 'login' ? 'bg-white text-black' : 'text-[var(--text-secondary)]'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setStudentMode('signup');
                setStudentError('');
              }}
              className={`flex-1 py-2 rounded-full text-xs font-medium transition ${
                studentMode === 'signup' ? 'bg-white text-black' : 'text-[var(--text-secondary)]'
              }`}
            >
              Sign Up
            </button>
          </div>

          {studentError && (
            <div className="mb-5 p-3.5 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{studentError}</span>
            </div>
          )}

          {studentMode === 'login' ? (
            <form onSubmit={handleStudentLogin} noValidate className="space-y-4">
              <div className="glow-input-wrap">
                <div className="glow-input-inner px-5 py-2.5">
                  <label htmlFor="student-usn" className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                    USN:
                  </label>
                  <input
                    id="student-usn"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="characters"
                    spellCheck={false}
                    value={usn}
                    onChange={(e) => setUsn(e.target.value.toUpperCase())}
                    placeholder="4YG24CS086"
                    required
                    className="w-full bg-transparent text-base sm:text-sm font-mono uppercase text-white placeholder-[var(--text-muted)] outline-none"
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
                disabled={studentSubmitting}
                className="pf-btn-primary w-full min-h-[48px] py-3 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{studentSubmitting ? 'Logging in...' : 'Login'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleStudentSignup} noValidate className="space-y-3.5 text-xs">
              <input
                type="text"
                placeholder="Full Name"
                value={signupForm.name}
                onChange={(e) => setSignupForm((p) => ({ ...p, name: e.target.value }))}
                required
                className="pf-input w-full px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="USN (e.g. 4YG24CS086)"
                value={signupForm.usn}
                onChange={(e) => setSignupForm((p) => ({ ...p, usn: e.target.value.toUpperCase() }))}
                required
                className="pf-input w-full px-4 py-2.5 text-sm font-mono uppercase"
              />
              <input
                type="email"
                placeholder="Email"
                value={signupForm.email}
                onChange={(e) => setSignupForm((p) => ({ ...p, email: e.target.value }))}
                required
                className="pf-input w-full px-4 py-2.5 text-sm"
              />
              <input
                type="password"
                placeholder="Set Password (min 6 chars)"
                value={signupForm.password}
                onChange={(e) => setSignupForm((p) => ({ ...p, password: e.target.value }))}
                required
                className="pf-input w-full px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={studentSubmitting}
                className="pf-btn-primary w-full min-h-[48px] py-3 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{studentSubmitting ? 'Creating Account...' : 'Create Student Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        {/* 2. ADMIN LOGIN PORTAL (BELOW STUDENT PORTAL, LOGIN ONLY) */}
        <div className="max-w-md w-full pf-card pf-fade-up p-8 sm:p-10 border-amber-400/30">
          <div className="text-center mb-7">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-amber-300">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <span className="pf-badge px-3 py-0.5 text-[10px] uppercase tracking-wider text-amber-300 border-amber-400/30 mb-2 inline-block">
              CampusCare Administration Console
            </span>
            <h2 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
              Administrator Login
            </h2>
          </div>

          {adminError && (
            <div className="mb-5 p-3.5 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{adminError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} noValidate className="space-y-4">
            <div className="glow-input-wrap">
              <div className="glow-input-inner px-5 py-2.5">
                <label htmlFor="admin-gmail-below" className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                  Gmail:
                </label>
                <input
                  id="admin-gmail-below"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={adminGmail}
                  onChange={(e) => setAdminGmail(e.target.value)}
                  placeholder="admin@gmail.com"
                  required
                  className="w-full bg-transparent text-base sm:text-sm text-white placeholder-[var(--text-muted)] outline-none"
                />
              </div>
            </div>

            <div className="glow-input-wrap">
              <div className="glow-input-inner px-5 py-2.5 flex items-center gap-2">
                <div className="flex-1">
                  <label htmlFor="admin-password-below" className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                    Password:
                  </label>
                  <input
                    id="admin-password-below"
                    type={showAdminPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full bg-transparent text-base sm:text-sm text-white placeholder-[var(--text-muted)] outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAdminPassword((v) => !v)}
                  aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                  className="p-1.5 text-[var(--text-muted)] hover:text-white transition"
                >
                  {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={adminSubmitting}
              className="pf-btn-primary w-full min-h-[48px] py-3 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{adminSubmitting ? 'Authenticating...' : 'Login'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
