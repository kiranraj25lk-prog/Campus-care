import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, X, FileText, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { formatTokenNumber, formatStatusLabel } from '../lib/complaintHelpers';

const STUDENT_PAGES = [
  { label: 'Student Dashboard', to: '/student/dashboard' },
  { label: 'File Complaint', to: '/student/new-complaint' },
  { label: 'My Complaints', to: '/student/complaints' },
  { label: 'Profile', to: '/student/profile' }
];

const ADMIN_PAGES = [
  { label: 'Admin Dashboard', to: '/admin/dashboard' },
  { label: 'All Complaints', to: '/admin/complaints' },
  { label: 'Analytics', to: '/admin/analytics' },
  { label: 'Departments', to: '/admin/departments' },
  { label: 'Users', to: '/admin/users' },
  { label: 'Reports', to: '/admin/reports' }
];

export default function CommandPalette() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('campuscare:open-command-palette', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('campuscare:open-command-palette', onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!open || !user?.id) return;
    let req = supabase.from('complaints').select('id, title, status, token_number').order('created_at', { ascending: false }).limit(40);
    if (user.role !== 'admin' && user.role !== 'staff') {
      req = req.eq('student_id', user.id);
    }
    req.then(({ data }) => {
      if (data) setComplaints(data);
    });
  }, [open, user?.id, user?.role]);

  const pages = user?.role === 'admin' || user?.role === 'staff' ? ADMIN_PAGES : STUDENT_PAGES;

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pages;
    return pages.filter((p) => p.label.toLowerCase().includes(q));
  }, [pages, query]);

  const filteredComplaints = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return complaints.slice(0, 5);
    return complaints
      .filter(
        (c) =>
          (c.title || '').toLowerCase().includes(q) ||
          formatTokenNumber(c).toLowerCase().includes(q) ||
          String(c.id).toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [complaints, query]);

  if (!open || !user) return null;

  const go = (path) => {
    setOpen(false);
    setQuery('');
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="pf-card w-full max-w-lg overflow-hidden shadow-2xl border border-[var(--border-glow)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search complaints by token/title or jump to a page..."
            className="flex-1 bg-transparent text-sm text-white placeholder-[var(--text-muted)] outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close command palette"
            className="p-1 rounded-full hover:bg-white/10 text-[var(--text-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-3 text-xs">
          <div>
            <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Compass className="w-3 h-3" /> Pages
            </p>
            {filteredPages.map((p) => (
              <button
                key={p.to}
                type="button"
                onClick={() => go(p.to)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/[0.07] text-white transition text-left"
              >
                <span>{p.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              </button>
            ))}
          </div>

          {filteredComplaints.length > 0 && (
            <div>
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <FileText className="w-3 h-3" /> Complaints
              </p>
              {filteredComplaints.map((c) => {
                const base = user.role === 'admin' || user.role === 'staff' ? '/admin/complaints' : '/student/complaints';
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => go(`${base}?id=${encodeURIComponent(c.id)}`)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-white/[0.07] text-white transition text-left"
                  >
                    <span className="truncate">
                      <span className="font-mono text-[var(--text-secondary)] mr-2">{formatTokenNumber(c)}</span>
                      {c.title}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                      {formatStatusLabel(c.status)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
