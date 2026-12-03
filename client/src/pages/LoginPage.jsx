import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, UserCheck, Shield, Briefcase, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const { showToast } = useToast();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please provide both email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login(email, password);
      showToast(`Welcome back, ${data.user.name}!`, 'success');

      if (data.user.role === 'admin' || data.user.role === 'staff') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (role) => {
    if (role === 'admin') {
      setEmail('admin@campuscare.edu');
      setPassword('Admin@123');
    } else if (role === 'staff') {
      setEmail('staff@campuscare.edu');
      setPassword('Staff@123');
    } else {
      setEmail('kiran@student.college.edu');
      setPassword('Student@123');
    }
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center nothing-dot-grid bg-[#F4F4F4] dark:bg-black py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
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
          SIGN IN
        </h1>
        <p className="mt-1.5 font-mono text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
          AUTHENTICATE TO ACCESS PORTAL
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white dark:bg-[#0D0D0D] py-8 px-6 sm:px-8 rounded-2xl border border-neutral-300 dark:border-neutral-800">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-[#D71921] flex items-start gap-2.5 text-xs text-[#D71921] dark:text-red-400 font-mono">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black text-neutral-950 dark:text-white focus:border-[#D71921] outline-none transition-colors font-mono"
                />
              </div>
            </div>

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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black text-neutral-950 dark:text-white focus:border-[#D71921] outline-none transition-colors font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full font-mono text-xs font-bold uppercase tracking-wider text-white bg-[#D71921] hover:bg-[#B9151C] transition-colors disabled:opacity-50"
            >
              <span>{submitting ? 'AUTHENTICATING...' : 'SIGN IN'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials Fill Buttons */}
          <div className="mt-6 pt-6 border-t border-neutral-200 dark:border-neutral-800">
            <span className="block font-mono text-[11px] font-bold text-neutral-500 uppercase tracking-widest text-center mb-3">
              QUICK DEMO FILL
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('student')}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-full border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black hover:border-neutral-950 dark:hover:border-white font-mono text-[11px] font-bold text-neutral-800 dark:text-neutral-200 transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#D71921]" />
                STUDENT
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('staff')}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-full border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black hover:border-neutral-950 dark:hover:border-white font-mono text-[11px] font-bold text-neutral-800 dark:text-neutral-200 transition-colors"
              >
                <Briefcase className="w-3.5 h-3.5" />
                STAFF
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin')}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-full border border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black hover:border-neutral-950 dark:hover:border-white font-mono text-[11px] font-bold text-neutral-800 dark:text-neutral-200 transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                ADMIN
              </button>
            </div>
          </div>

          <div className="mt-6 text-center font-mono text-xs text-neutral-500 dark:text-neutral-400">
            NO ACCOUNT?{' '}
            <Link to="/register" className="font-bold text-[#D71921] hover:underline">
              REGISTER
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
