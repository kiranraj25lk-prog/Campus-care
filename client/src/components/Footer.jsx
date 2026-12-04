import React from 'react';
import { Link } from 'react-router-dom';
import CampusCareLogo from './CampusCareLogo';

export default function Footer() {
  return (
    <footer className="px-4 sm:px-6 pb-8 pt-10">
      <div className="max-w-[1200px] mx-auto pf-card px-6 sm:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[var(--border-subtle)]">
          <div className="space-y-2">
            <CampusCareLogo size="md" />
            <p className="text-xs text-[var(--text-muted)] max-w-sm">
              Institutional portal for logging, routing, and resolving campus grievances.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--text-secondary)]">
            <Link to="/login?role=student" className="hover:text-white transition-colors">
              Student Login
            </Link>
            <Link to="/login?role=staff" className="hover:text-white transition-colors">
              Warden Login
            </Link>
            <Link to="/register" className="hover:text-white transition-colors">
              Sign Up
            </Link>
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[var(--text-muted)]">
          <span>&copy; 2026 CampusCare. Institutional Grievance System.</span>
          <span>grievance@campuscare.edu</span>
        </div>
      </div>
    </footer>
  );
}
