import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CampusCareLogo from '../components/CampusCareLogo';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'staff' ? 'staff' : 'student';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: initialRole,
    branch: 'Computer Science & Engineering',
    semester: '1st Semester'
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam === 'staff' || roleParam === 'student') {
      setFormData(prev => ({ ...prev, role: roleParam }));
    }
  }, [searchParams]);

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const branches = [
    'Computer Science & Engineering',
    'Electronics & Communication',
    'Information Science & Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical & Electronics',
    'Artificial Intelligence & Data Science'
  ];

  const semesters = [
    '1st Semester',
    '2nd Semester',
    '3rd Semester',
    '4th Semester',
    '5th Semester',
    '6th Semester',
    '7th Semester',
    '8th Semester'
  ];

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        branch: formData.role === 'staff' ? 'Staff / Support' : formData.branch,
        semester: formData.role === 'staff' ? 'Staff' : formData.semester
      });

      showToast('Account created successfully!', 'success');
      if (formData.role === 'staff') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen liquid-bg flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center mb-6">
        <Link to="/" className="inline-flex items-center">
          <CampusCareLogo size="lg" />
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="liquid-glass-card rounded-[32px] p-8 sm:p-10">
          <div className="text-center mb-7">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Create Account
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300/75">
              Sign up to access the grievance portal
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/15 border border-rose-400/35 flex items-start gap-2.5 text-xs text-rose-200 backdrop-blur-md">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3 mb-2">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, role: 'student' }))}
                className={`py-2.5 px-3 rounded-full text-xs font-semibold transition-all ${
                  formData.role === 'student'
                    ? 'bg-gradient-to-r from-sky-200 via-sky-400 to-blue-600 text-slate-950 shadow-[0_0_20px_-4px_rgba(56,189,248,0.65)]'
                    : 'liquid-glass-btn text-slate-200'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, role: 'staff' }))}
                className={`py-2.5 px-3 rounded-full text-xs font-semibold transition-all ${
                  formData.role === 'staff'
                    ? 'bg-gradient-to-r from-sky-200 via-sky-400 to-blue-600 text-slate-950 shadow-[0_0_20px_-4px_rgba(56,189,248,0.65)]'
                    : 'liquid-glass-btn text-slate-200'
                }`}
              >
                Warden
              </button>
            </div>

            <div className="liquid-glass-input rounded-full px-5 py-2.5">
              <label className="block text-[11px] font-medium text-slate-300/70 leading-none mb-1">
                Full Name:
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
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
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
                />
              </div>
            </div>

            {formData.role === 'student' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="liquid-glass-input rounded-full px-5 py-2.5">
                  <label className="block text-[11px] font-medium text-slate-300/70 leading-none mb-1">
                    Branch:
                  </label>
                  <select
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    className="w-full bg-transparent text-xs text-white outline-none"
                  >
                    {branches.map(b => (
                      <option key={b} value={b} className="bg-slate-950 text-white">{b}</option>
                    ))}
                  </select>
                </div>

                <div className="liquid-glass-input rounded-full px-5 py-2.5">
                  <label className="block text-[11px] font-medium text-slate-300/70 leading-none mb-1">
                    Semester:
                  </label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                    className="w-full bg-transparent text-xs text-white outline-none"
                  >
                    {semesters.map(s => (
                      <option key={s} value={s} className="bg-slate-950 text-white">{s}</option>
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
                    value={formData.password}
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
                    value={formData.confirmPassword}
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
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full text-sm font-semibold text-slate-950 bg-gradient-to-r from-sky-200 via-sky-400 to-blue-600 shadow-[0_0_24px_rgba(56,189,248,0.55)] hover:shadow-[0_0_32px_rgba(56,189,248,0.8)] transition-all disabled:opacity-50"
            >
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10 text-center text-xs text-slate-300/75">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-sky-300 hover:text-sky-200">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
