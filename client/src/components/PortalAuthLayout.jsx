import React from 'react';
import { AlertCircle } from 'lucide-react';
import Navbar from './Navbar';

export default function PortalAuthLayout({
  icon: Icon,
  badgeText,
  title,
  subtitle,
  error,
  accentBorderClass = 'border-[var(--border-subtle)]',
  accentBadgeClass = 'text-white',
  accentIconBgClass = 'bg-white/10 border-white/20 text-white',
  maxWidthClass = 'max-w-md',
  footer,
  children
}) {
  return (
    <div className="min-h-screen portfolite-wave-bg flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col items-center justify-center">
        <div className={`${maxWidthClass} w-full pf-card pf-fade-up p-8 sm:p-10 ${accentBorderClass}`}>
          <div className="text-center mb-7">
            {Icon && (
              <div className={`w-12 h-12 mx-auto mb-3 rounded-2xl border flex items-center justify-center ${accentIconBgClass}`}>
                <Icon className="w-6 h-6" />
              </div>
            )}
            {badgeText && (
              <span className={`pf-badge px-3 py-0.5 text-[10px] uppercase tracking-wider mb-2 inline-block ${accentBadgeClass}`}>
                {badgeText}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">{title}</h1>
            {subtitle && (
              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{subtitle}</p>
            )}
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {children}

          {footer && (
            <div className="mt-7 pt-5 border-t border-[var(--border-subtle)] text-center">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
