import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import CampusCareLogo from './CampusCareLogo';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const navLinks = [
    { name: 'Student Login', to: '/login?role=student' },
    { name: 'Warden Login', to: '/login?role=staff' },
    { name: 'Sign Up', to: '/register' },
    { name: 'Privacy', to: '/privacy' },
    { name: 'Terms', to: '/terms' }
  ];

  const dashboardPath = user
    ? user.role === 'admin' || user.role === 'staff'
      ? '/admin/dashboard'
      : '/student/dashboard'
    : '/login';

  return (
    <header className="sticky top-0 z-40 px-4 sm:px-6 pt-4 pb-2">
      <div className="max-w-[1200px] mx-auto rounded-full bg-[var(--surface-glass)] backdrop-blur-2xl border border-[var(--border-subtle)] px-4 sm:px-6 h-14 flex items-center justify-between shadow-[0_8px_32px_rgba(0,0,0,0.18)]">
        <Link to="/" className="flex items-center shrink-0">
          <CampusCareLogo size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.to}
              className="text-[13px] font-normal text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-200"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="pf-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>

          {user ? (
            <Link
              to={dashboardPath}
              className="pf-btn-primary inline-flex items-center gap-2 px-4 py-1.5 text-[13px] font-medium"
            >
              <span>Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <Link
              to="/register"
              className="pf-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 text-[13px] font-medium"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="pf-btn-ghost p-2"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="pf-btn-ghost p-2"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden max-w-[1200px] mx-auto mt-2 pf-card p-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full hover:bg-white/[0.04]"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-[var(--border-subtle)]">
            <Link
              to={user ? dashboardPath : '/register'}
              onClick={() => setMobileOpen(false)}
              className="pf-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-medium"
            >
              <span>{user ? 'Dashboard' : 'Get Started'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
