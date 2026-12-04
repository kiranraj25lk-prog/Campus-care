import React, { useState, useEffect, useRef } from 'react';
import { Menu, Bell, Check, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../api/client';

export default function Topbar({ onToggleMobileSidebar, pageTitle = 'Dashboard' }) {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const data = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000); // 20s poll
    return () => clearInterval(interval);
  }, []);

  // Close notifications popover on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all', {});
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all notifications read:', err);
    }
  };

  const handleMarkOneRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`, {});
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking read:', err);
    }
  };

  const isStudent = user?.role === 'student';

  return (
    <header className="sticky top-0 z-20 bg-white/[0.04] backdrop-blur-2xl border-b border-white/15 shadow-[inset_0_-1px_0_rgba(255,255,255,0.06)] h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-colors">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="md:hidden p-2 rounded-full liquid-glass-btn text-slate-200 focus:outline-none"
          aria-label="Toggle navigation drawer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right: Theme Toggle, Notifications & User Chip */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Dark/Light Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full liquid-glass-btn text-slate-200 focus:outline-none"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-sky-300" />
          ) : (
            <Moon className="w-4 h-4 text-slate-200" />
          )}
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2 rounded-full liquid-glass-btn text-slate-200 focus:outline-none"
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
            <div className="absolute right-0 mt-2 w-80 sm:w-96 liquid-glass-card rounded-2xl py-2 z-50">
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
                <span className="text-sm font-semibold text-white">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs font-medium text-sky-300 hover:text-sky-200 flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-white/10">
                {notifications.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => !item.is_read && handleMarkOneRead(item.id)}
                      className={`px-4 py-3 text-xs cursor-pointer transition-colors ${
                        item.is_read === 0
                          ? 'bg-sky-500/10 hover:bg-sky-500/15'
                          : 'hover:bg-white/5 text-slate-400'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className={`font-medium ${item.is_read === 0 ? 'text-white font-semibold' : 'text-slate-300'}`}>
                          {item.message}
                        </p>
                        {item.is_read === 0 && (
                          <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0 mt-1" />
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 mt-1 block">
                        {item.created_at}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Chip */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-white/15">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-white via-neutral-200 to-neutral-400 text-black flex items-center justify-center font-bold text-xs uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_0_16px_-4px_rgba(255,255,255,0.4)]">
            {user?.name ? user.name.slice(0, 2) : 'CC'}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-white leading-tight">
              {user?.name || 'Authorized User'}
            </p>
            <p className="text-[11px] text-slate-400 leading-tight">
              {isStudent ? (
                `${user?.branch || 'General'} • ${user?.semester || 'Semester'}`
              ) : (
                user?.role === 'staff' ? 'Warden Desk' : 'Administration Desk'
              )}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
