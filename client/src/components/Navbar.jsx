import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const navLinks = [
    { name: 'HOME', href: '/' },
    { name: 'MODULES', href: '/#features' },
    { name: 'PORTALS', href: '/#portals' },
    { name: 'FAQ', href: '/#faq' },
    { name: 'PRIVACY', href: '/privacy' }
  ];

  const dashboardPath = user
    ? user.role === 'admin' || user.role === 'staff'
      ? '/admin/dashboard'
      : '/student/dashboard'
    : '/login';

  return (
    <header className="sticky top-0 z-40 bg-[#F4F4F4]/95 dark:bg-black/95 backdrop-blur-sm border-b border-neutral-300 dark:border-neutral-800 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Wordmark */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D71921] shrink-0" />
            <span className="font-dot text-xl sm:text-2xl font-bold tracking-wider text-neutral-950 dark:text-white uppercase">
              CAMPUSCARE
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="font-mono text-xs tracking-widest text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Desktop Auth & Theme Toggle */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-full border border-neutral-300 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-950 dark:hover:border-white transition-colors"
              title="Toggle Theme"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider text-white bg-[#D71921] hover:bg-[#B9151C] transition-colors"
              >
                <span>DASHBOARD</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-800 hover:border-neutral-950 dark:hover:border-white transition-colors"
                >
                  LOGIN
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider text-white bg-[#D71921] hover:bg-[#B9151C] transition-colors"
                >
                  REGISTER
                </Link>
              </>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-full border border-neutral-300 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-full border border-neutral-300 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-b border-neutral-300 dark:border-neutral-800 bg-[#F4F4F4] dark:bg-black px-4 pt-3 pb-6 space-y-2">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 font-mono text-xs tracking-widest text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white border-b border-neutral-200 dark:border-neutral-900"
            >
              {link.name}
            </a>
          ))}
          <div className="pt-4 flex flex-col gap-2.5">
            {user ? (
              <Link
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider text-white bg-[#D71921]"
              >
                DASHBOARD
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-800"
                >
                  LOGIN
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider text-white bg-[#D71921]"
                >
                  REGISTER
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
