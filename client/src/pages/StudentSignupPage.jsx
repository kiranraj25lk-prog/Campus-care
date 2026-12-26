import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';

const VTU_USN_REGEX = /^[0-9][A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/;

const BRANCHES = [
  'Computer Science & Engineering',
  'Electronics & Communication',
  'Information Science & Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical & Electronics',
  'Artificial Intelligence & Data Science'
];

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

export default function StudentSignupPage() {
  const [form, setForm] = useState({
    name: '',
    usn: '',
    email: '',
    branch: BRANCHES[0],
    semester: '5',
    password: '',
    confirmPassword: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { registerStudent } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const normalizedUsn = form.usn.trim().toUpperCase();
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (!VTU_USN_REGEX.test(normalizedUsn)) {
      setError('Enter a valid VTU USN (e.g. 4YG24CS086).');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerStudent({ ...form, usn: normalizedUsn });
      if (res.session) {
        showToast('Student account created!', 'success');
        navigate('/student/dashboard', { replace: true });
      } else {
        showToast('Account created! Check your email to verify, then sign in.', 'success');
        navigate('/student/login', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Sign up failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen portfolite-wave-bg flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 flex items-center justify-center">
        <div className="max-w-lg w-full pf-card pf-fade-up p-8 sm:p-10 border-cyan-400/25">
          <div className="text-center mb-6">
            <div className="w-11 h-11 mx-auto mb-3 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="pf-badge px-3 py-0.5 text-[10px] uppercase tracking-wider text-cyan-300 border-cyan-400/30 mb-2 inline-block">
              CampusCare Student Portal
            </span>
            <h1 className="text-2xl font-normal text-white">Student Sign Up</h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Create your student grievance account
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3.5 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
                className="pf-input px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="USN (e.g. 4YG24CS086)"
                value={form.usn}
                onChange={(e) => setForm((p) => ({ ...p, usn: e.target.value.toUpperCase() }))}
                required
                className="pf-input px-4 py-2.5 text-sm font-mono uppercase"
              />
            </div>

            <input
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              required
              className="pf-input w-full px-4 py-2.5 text-sm"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={form.branch}
                onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))}
                className="pf-input px-4 py-2.5 text-xs"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b} className="bg-[var(--surface-card)]">{b}</option>
                ))}
              </select>
              <select
                value={form.semester}
                onChange={(e) => setForm((p) => ({ ...p, semester: e.target.value }))}
                className="pf-input px-4 py-2.5 text-xs"
              >
                {SEMESTERS.map((s) => (
                  <option key={s} value={s} className="bg-[var(--surface-card)]">Semester {s}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="password"
                placeholder="Password (min 6 chars)"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                required
                className="pf-input px-4 py-2.5 text-sm"
              />
              <input
                type="password"
                placeholder="Confirm Password"
                value={form.confirmPassword}
                onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                required
                className="pf-input px-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="pf-btn-primary w-full py-3 text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{submitting ? 'Creating Account...' : 'Create Student Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] text-center space-y-2 text-xs">
            <div>
              <span className="text-[var(--text-muted)]">Already registered? </span>
              <Link to="/student/login" className="text-white hover:underline font-medium">
                Student Login
              </Link>
            </div>
            <div>
              <Link to="/admin/login" className="text-[var(--text-muted)] hover:text-white">
                Admin? Go to admin login
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
