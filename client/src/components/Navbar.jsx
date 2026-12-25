import React from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import CampusCareLogo from './CampusCareLogo';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 px-4 sm:px-6 pt-4 pb-2">
      <div className="max-w-[1200px] mx-auto rounded-full bg-[var(--surface-glass)] backdrop-blur-2xl border border-[var(--border-subtle)] px-4 sm:px-6 h-14 flex items-center justify-between shadow-[0_8px_32px_rgba(0,0,0,0.18)]">
        <Link to="/" className="flex items-center shrink-0">
          <CampusCareLogo size="md" />
        </Link>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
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
        </div>
      </div>
    </header>
  );
}
