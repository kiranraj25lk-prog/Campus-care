import React, { useState, useRef } from 'react';
import { Menu, Bell, Sun, Moon, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import LanguageSwitcher from './LanguageSwitcher';

export default function Topbar({ onToggleMobileSidebar, pageTitle = 'Dashboard' }) {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const unreadCount = 0;
  const notifications = [];

  const isStudent = user?.role === 'student';

  return (
    <header className="sticky top-0 z-20 bg-[var(--surface-shell)] backdrop-blur-2xl border-b border-[var(--border-subtle)] h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="md:hidden pf-btn-ghost p-2"
          aria-label="Toggle navigation drawer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-medium text-white tracking-tight">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right: Command Palette, Language, Theme Toggle, Notifications & User Chip */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('campuscare:open-command-palette'))}
          className="pf-btn-ghost hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)]"
          title="Open Command Palette (Ctrl+K / Cmd+K)"
        >
          <Search className="w-3.5 h-3.5" />
          <span>⌘K</span>
        </button>

        <LanguageSwitcher />

        <button
          type="button"
          onClick={toggleTheme}
          className="pf-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative pf-btn-ghost p-2 text-white"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-white text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 pf-card bg-[var(--surface-card)] py-2 z-50 shadow-[0_20px_50px_rgba(0,0,0,0.28)]">
              <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border-subtle)]">
                <span className="text-xs font-medium uppercase tracking-wider text-white">
                  Notifications
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                <div className="py-6 text-center text-xs text-[var(--text-muted)]">
                  No notifications yet.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Chip */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-[var(--border-subtle)]">
          <div className="w-9 h-9 rounded-full bg-white/[0.10] border border-[var(--border-glow)] text-white flex items-center justify-center font-medium text-xs uppercase">
            {user?.name ? user.name.slice(0, 2) : 'CC'}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-medium text-white leading-tight">
              {user?.name || 'Authorized User'}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] leading-tight">
              {user?.role === 'admin' ? 'Administrator' : 'Student'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
