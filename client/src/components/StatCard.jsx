import React from 'react';

export default function StatCard({ title, value, icon: Icon, subtext }) {
  return (
    <div className="pf-card p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
          {title}
        </span>
        <div className="w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.06] border border-[var(--border-subtle)] text-white">
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-light text-white tracking-tight">
          {value !== undefined ? value : 0}
        </span>
        {subtext && (
          <span className="text-xs text-[var(--text-muted)] font-normal">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
}
