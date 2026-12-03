import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CampusCareLogo from '../components/CampusCareLogo';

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
    <div className="liquid-glass-card rounded-[32px] p-8 sm:p-10">
      <div className="text-center mb-7">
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

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="liquid-glass-input rounded-full px-5 py-2.5">
          <label className="block text-[11px] font-medium text-slate-300/70 leading-none mb-1">
            Full Name:
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
            className="w-full bg-transparent text-sm text-white placeholder-slate-400/60 outline-none"
          />
        </div>

        <div className="glow-input-wrap">
          <div className="glow-input-inner px-5 py-2.5">
            <label className="block text-[11px] font-medium text-slate-400 leading-none mb-1">
              Email:
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
            />
          </div>
        </div>

        {role === 'student' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="liquid-glass-input rounded-full px-5 py-2.5">
              <label className="block text-[11px] font-medium text-slate-300/70 leading-none mb-1">
                Branch:
              </label>
              <select
                name="branch"
                value={form.branch}
                onChange={handleChange}
                className="w-full bg-transparent text-xs text-white outline-none"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b} className="bg-slate-950 text-white">
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="liquid-glass-input rounded-full px-5 py-2.5">
              <label className="block text-[11px] font-medium text-slate-300/70 leading-none mb-1">
                Semester:
              </label>
              <select
                name="semester"
                value={form.semester}
                onChange={handleChange}
                className="w-full bg-transparent text-xs text-white outline-none"
              >
                {SEMESTERS.map((s) => (
                  <option key={s} value={s} className="bg-slate-950 text-white">
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="liquid-glass-input rounded-full px-5 py-2.5">
              <label className="block text-[11px] font-medium text-slate-300/70 leading-none mb-1">
                Division / Block:
              </label>
              <select
                name="division"
                value={form.division}
                onChange={handleChange}
                className="w-full bg-transparent text-xs text-white outline-none"
              >
                {WARDEN_DIVISIONS.map((d) => (
                  <option key={d} value={d} className="bg-slate-950 text-white">
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="liquid-glass-input rounded-full px-5 py-2.5">
              <label className="block text-[11px] font-medium text-slate-300/70 leading-none mb-1">
                Designation:
              </label>
              <select
                name="designation"
                value={form.designation}
                onChange={handleChange}
                className="w-full bg-transparent text-xs text-white outline-none"
              >
                {WARDEN_DESIGNATIONS.map((r) => (
                  <option key={r} value={r} className="bg-slate-950 text-white">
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
              <label className="block text-[11px] font-medium text-slate-400 leading-none mb-1">
                Password:
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
              />
            </div>
          </div>

          <div className="glow-input-wrap">
            <div className="glow-input-inner px-5 py-2.5">
              <label className="block text-[11px] font-medium text-slate-400 leading-none mb-1">
                Confirm Password:
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-violet-400 via-violet-500 to-purple-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_24px_rgba(139,92,246,0.55)] hover:shadow-[0_0_32px_rgba(167,139,250,0.85)] transition-all disabled:opacity-50"
        >
          <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-white/15 text-center text-xs text-slate-300/80">
        Already registered?{' '}
        <Link to={loginTo} className="font-semibold text-violet-300 hover:text-violet-200">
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
  const showWarden = !roleFilter || roleFilter === 'staff' || roleFilter === 'warden';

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
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role,
        branch: role === 'staff' ? form.division : form.branch,
        semester: role === 'staff' ? form.designation : form.semester
      });
      showToast('Account created successfully!', 'success');
      navigate(role === 'staff' ? '/admin/dashboard' : '/student/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen liquid-bg flex flex-col py-6 px-4 sm:px-8">
      <div className="w-full flex items-center justify-between mb-8">
        <Link to="/" className="inline-flex items-center">
          <CampusCareLogo size="md" />
        </Link>
      </div>

      <div className="flex-1 flex flex-col justify-center">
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

          {showWarden && (
            <SignupBoard
              title="Warden Sign Up"
              subtitle="Create your warden account"
              role="staff"
              form={wardenForm}
              setForm={setWardenForm}
              submitting={wardenSubmitting}
              error={wardenError}
              loginTo="/login?role=staff"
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
      </div>
    </div>
  );
}
