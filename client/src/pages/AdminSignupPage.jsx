import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';

const DIVISIONS = [
  'Hostel Affairs',
  'Campus Living & Dining',
  'IT & Network Services',
  'Infrastructure & Maintenance',
  'Academic & Examination Affairs'
];

const DESIGNATIONS = [
  'Hostel Warden',
  'Chief Warden',
  'Lab In-charge',
  'HOD',
  'Maintenance Lead'
];

export default function AdminSignupPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    division: DIVISIONS[0],
    designation: DESIGNATIONS[0],
    password: '',
    confirmPassword: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { registerAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = form.email.trim().toLowerCase();
    if (!form.name.trim() || !normalizedEmail || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (!/^[^\s@]+@gmail\.com$/.test(normalizedEmail)) {
      setError('Please enter a valid @gmail.com address.');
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
      const res = await registerAdmin({ ...form, email: normalizedEmail });
      if (res.user?.role === 'admin') {
        showToast('Administrator account created!', 'success');
        navigate('/admin/dashboard', { replace: true });
      } else {
        showToast('Admin account registered. Confirm role=admin in Supabase profiles, then log in.', 'info');
        navigate('/admin/login', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Admin sign up failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen portfolite-wave-bg flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 flex items-center justify-center">
        <div className="max-w-lg w-full pf-card pf-fade-up p-8 sm:p-10 border-amber-400/30">
          <div className="text-center mb-6">
            <div className="w-11 h-11 mx-auto mb-3 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-amber-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="pf-badge px-3 py-0.5 text-[10px] uppercase tracking-wider text-amber-300 border-amber-400/30 mb-2 inline-block">
              CampusCare Administration Console
            </span>
            <h1 className="text-2xl font-normal text-white">Administrator Sign Up</h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Create an administrator account with your Gmail
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3.5 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <input
              type="text"
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
              className="pf-input w-full px-4 py-2.5 text-sm"
            />

            <input
              type="email"
              placeholder="Admin Gmail (example@gmail.com)"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              required
              className="pf-input w-full px-4 py-2.5 text-sm"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={form.division}
                onChange={(e) => setForm((p) => ({ ...p, division: e.target.value }))}
                className="pf-input px-4 py-2.5 text-xs"
              >
                {DIVISIONS.map((d) => (
                  <option key={d} value={d} className="bg-[var(--surface-card)]">{d}</option>
                ))}
              </select>
              <select
                value={form.designation}
                onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
                className="pf-input px-4 py-2.5 text-xs"
              >
                {DESIGNATIONS.map((r) => (
                  <option key={r} value={r} className="bg-[var(--surface-card)]">{r}</option>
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
              <span>{submitting ? 'Creating Account...' : 'Create Admin Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] text-center space-y-2 text-xs">
            <div>
              <span className="text-[var(--text-muted)]">Already registered? </span>
              <Link to="/admin/login" className="text-white hover:underline font-medium">
                Administrator Login
              </Link>
            </div>
            <div>
              <Link to="/student/login" className="text-[var(--text-muted)] hover:text-white">
                Student? Go to student login
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
