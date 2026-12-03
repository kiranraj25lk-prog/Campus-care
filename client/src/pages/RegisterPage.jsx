import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, AlertCircle, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    branch: 'Computer Science & Engineering',
    semester: '1st Semester'
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const { showToast } = useToast();
  const { isDark, toggleTheme } = useTheme();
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
    <div className="min-h-screen flex flex-col justify-center nothing-dot-grid bg-[#F4F4F4] dark:bg-black py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg px-4 sm:px-0">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D71921]" />
            <span className="font-dot text-2xl font-bold tracking-wider text-neutral-950 dark:text-white uppercase">
              CAMPUSCARE
            </span>
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-full border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-[#0D0D0D] text-neutral-700 dark:text-neutral-300 hover:border-neutral-950 dark:hover:border-white transition-colors"
            title="Toggle Theme"
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <h1 className="font-dot text-3xl font-bold text-neutral-950 dark:text-white tracking-tight uppercase">
          CREATE ACCOUNT
        </h1>
        <p className="mt-1.5 font-mono text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
          REGISTER WITH INSTITUTIONAL DETAILS
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg px-4 sm:px-0">
        <div className="bg-white dark:bg-[#0D0D0D] py-8 px-6 sm:px-8 rounded-2xl border border-neutral-300 dark:border-neutral-800">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-[#D71921] flex items-start gap-2.5 text-xs text-[#D71921] dark:text-red-400 font-mono">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Account Type Selection */}
            <div>
              <label className="block font-mono text-[11px] font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-widest mb-1.5">
                ACCOUNT TYPE
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: 'student' }))}
                  className={`py-2.5 px-3 rounded-full border font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                    formData.role === 'student'
                      ? 'border-[#D71921] bg-[#D71921] text-white'
                      : 'border-neutral-300 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-950 dark:hover:border-white'
                  }`}
                >
                  STUDENT
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: 'staff' }))}
                  className={`py-2.5 px-3 rounded-full border font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                    formData.role === 'staff'
                      ? 'border-[#D71921] bg-[#D71921] text-white'
                      : 'border-neutral-300 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-950 dark:hover:border-white'
                  }`}
                >
                  STAFF / LEAD
                </button>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-widest mb-1.5">
                FULL NAME
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Kiran Kumar"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black text-neutral-950 dark:text-white focus:border-[#D71921] outline-none transition-colors font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-widest mb-1.5">
                COLLEGE EMAIL
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="kiran@student.college.edu"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black text-neutral-950 dark:text-white focus:border-[#D71921] outline-none transition-colors font-mono"
                />
              </div>
            </div>

            {formData.role === 'student' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[11px] font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-widest mb-1.5">
                    BRANCH
                  </label>
                  <select
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black text-neutral-950 dark:text-white focus:border-[#D71921] outline-none transition-colors"
                  >
                    {branches.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-widest mb-1.5">
                    SEMESTER
                  </label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black text-neutral-950 dark:text-white focus:border-[#D71921] outline-none transition-colors"
                  >
                    {semesters.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[11px] font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-widest mb-1.5">
                  PASSWORD
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black text-neutral-950 dark:text-white focus:border-[#D71921] outline-none transition-colors font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-widest mb-1.5">
                  CONFIRM
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black text-neutral-950 dark:text-white focus:border-[#D71921] outline-none transition-colors font-mono"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-3 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full font-mono text-xs font-bold uppercase tracking-wider text-white bg-[#D71921] hover:bg-[#B9151C] transition-colors disabled:opacity-50"
            >
              <span>{submitting ? 'REGISTERING...' : 'COMPLETE REGISTRATION'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center font-mono text-xs text-neutral-500 dark:text-neutral-400">
            ALREADY REGISTERED?{' '}
            <Link to="/login" className="font-bold text-[#D71921] hover:underline">
              SIGN IN
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
