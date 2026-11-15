import React from 'react';
import { Clock, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';

/**
 * Colour-coded status badges:
 * red = Pending
 * yellow = In Progress
 * green = Resolved
 * orange = Escalated
 */
export default function StatusBadge({ status, showIcon = true, size = 'sm' }) {
  let badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900';
  let Icon = Clock;

  if (status === 'In Progress') {
    badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900';
    Icon = RefreshCw;
  } else if (status === 'Resolved') {
    badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900';
    Icon = CheckCircle2;
  } else if (status === 'Escalated') {
    badgeStyle = 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-900';
    Icon = AlertTriangle;
  }

  const sizeClasses = size === 'lg'
    ? 'px-3 py-1.5 text-xs font-semibold'
    : 'px-2.5 py-1 text-xs font-medium';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border ${badgeStyle} ${sizeClasses}`}>
      {showIcon && (
        <Icon className={`w-3.5 h-3.5 shrink-0 ${status === 'In Progress' ? 'animate-spin' : ''}`} />
      )}
      <span>{status || 'Pending'}</span>
    </span>
  );
}
