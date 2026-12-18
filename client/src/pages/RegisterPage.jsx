import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const BRANCHES = [
  'Computer Science & Engineering',
  'Electronics & Communication',
  'Information Science & Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical & Electronics',
  'Artificial Intelligence & Data Science'
];

const SEMESTERS = [
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester'
];

const WARDEN_DIVISIONS = [
  'Hostel Affairs',
  'Campus Living & Dining',
  'IT & Network Services',
  'Infrastructure & Maintenance',
  'Academic & Examination Affairs'
];

const WARDEN_DESIGNATIONS = [
  'Hostel Warden',
  'Chief Warden',
  'Lab In-charge',
  'HOD',
  'Maintenance Lead'
];

function SignupBoard({
  title,
  subtitle,
  role,
  form,
  setForm,
  onSubmit,
  submitting,
  error,
  loginTo
}) {
  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="pf-card pf-fade-up p-8 sm:p-10">
      <div className="text-center mb-7">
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

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="pf-input px-5 py-2.5">
          <label className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
            Full Name:
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
            className="w-full bg-transparent text-sm text-white placeholder-[var(--text-muted)] outline-none"
          />
        </div>

        <div className="glow-input-wrap">
          <div className="glow-input-inner px-5 py-2.5">
            <label className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
              Email:
            </label>
            <input
              type="email"
              name="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="w-full bg-transparent text-base sm:text-sm text-white placeholder-[var(--text-muted)] outline-none"
            />
          </div>
        </div>

        {role === 'student' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="pf-input px-5 py-2.5">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                Branch:
              </label>
              <select
                name="branch"
                value={form.branch}
                onChange={handleChange}
                className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none cursor-pointer"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="pf-input px-5 py-2.5">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                Semester:
              </label>
              <select
                name="semester"
                value={form.semester}
                onChange={handleChange}
                className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none cursor-pointer"
              >
                {SEMESTERS.map((s) => (
                  <option key={s} value={s} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="pf-input px-5 py-2.5">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                Division / Block:
              </label>
              <select
                name="division"
                value={form.division}
                onChange={handleChange}
                className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none cursor-pointer"
              >
                {WARDEN_DIVISIONS.map((d) => (
                  <option key={d} value={d} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="pf-input px-5 py-2.5">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                Designation:
              </label>
              <select
                name="designation"
                value={form.designation}
                onChange={handleChange}
                className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none cursor-pointer"
              >
                {WARDEN_DESIGNATIONS.map((r) => (
                  <option key={r} value={r} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="glow-input-wrap">
            <div className="glow-input-inner px-5 py-2.5">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                Password:
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="w-full bg-transparent text-sm text-white placeholder-[var(--text-muted)] outline-none"
              />
            </div>
          </div>

          <div className="glow-input-wrap">
            <div className="glow-input-inner px-5 py-2.5">
              <label className="block text-[11px] font-medium text-[var(--text-muted)] leading-none mb-1">
                Confirm Password:
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="w-full bg-transparent text-sm text-white placeholder-[var(--text-muted)] outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="pf-btn-primary relative z-10 touch-manipulation cursor-pointer w-full min-h-[48px] mt-2 inline-flex items-center justify-center gap-2 py-3 px-6 text-sm font-medium disabled:opacity-50"
        >
          <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)]">
        Already registered?{' '}
        <Link to={loginTo} className="font-medium text-white hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const roleFilter = searchParams.get('role');
  const showStudent = !roleFilter || roleFilter === 'student';
  const showAdmin = !roleFilter || roleFilter === 'admin' || roleFilter === 'staff' || roleFilter === 'warden';

  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    branch: BRANCHES[0],
    semester: SEMESTERS[0]
  });
  const [studentSubmitting, setStudentSubmitting] = useState(false);
  const [studentError, setStudentError] = useState('');

  const [wardenForm, setWardenForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    division: WARDEN_DIVISIONS[0],
    designation: WARDEN_DESIGNATIONS[0]
  });
  const [wardenSubmitting, setWardenSubmitting] = useState(false);
  const [wardenError, setWardenError] = useState('');

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const submitSignup = async ({ role, form, setError, setSubmitting }) => {
    setError('');
    if (!form.name || !form.email || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        name: form.name,
        email: form.email,
        password: form.password
      });
      if (res.session) {
        showToast('Account created successfully!', 'success');
        navigate(res.user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
      } else {
        showToast('Account created! Please check your email to confirm, then sign in.', 'success');
        navigate('/login');
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen portfolite-wave-bg flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col justify-center">
        <div className="max-w-lg w-full mx-auto flex flex-col gap-6">
          {showStudent && (
            <SignupBoard
              title="Student Sign Up"
              subtitle="Create your student account"
              role="student"
              form={studentForm}
              setForm={setStudentForm}
              submitting={studentSubmitting}
              error={studentError}
              loginTo="/login?role=student"
              onSubmit={(e) => {
                e.preventDefault();
                submitSignup({
                  role: 'student',
                  form: studentForm,
                  setError: setStudentError,
                  setSubmitting: setStudentSubmitting
                });
              }}
            />
          )}

          {showAdmin && (
            <SignupBoard
              title="Admin Sign Up"
              subtitle="Create your admin account"
              role="staff"
              form={wardenForm}
              setForm={setWardenForm}
              submitting={wardenSubmitting}
              error={wardenError}
              loginTo="/login?role=admin"
              onSubmit={(e) => {
                e.preventDefault();
                submitSignup({
                  role: 'staff',
                  form: wardenForm,
                  setError: setWardenError,
                  setSubmitting: setWardenSubmitting
                });
              }}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
