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
  let badgeStyle = 'bg-rose-500/15 text-rose-300 border-rose-400/30';
  let Icon = Clock;

  if (status === 'In Progress') {
    badgeStyle = 'bg-amber-500/15 text-amber-300 border-amber-400/30';
    Icon = RefreshCw;
  } else if (status === 'Resolved') {
    badgeStyle = 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30';
    Icon = CheckCircle2;
  } else if (status === 'Escalated') {
    badgeStyle = 'bg-orange-500/15 text-orange-300 border-orange-400/30';
    Icon = AlertTriangle;
  }

  const sizeClasses = size === 'lg'
    ? 'px-3 py-1.5 text-xs font-semibold'
    : 'px-2.5 py-1 text-xs font-medium';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md ${badgeStyle} ${sizeClasses}`}>
      {showIcon && (
        <Icon className={`w-3.5 h-3.5 shrink-0 ${status === 'In Progress' ? 'animate-spin' : ''}`} />
      )}
      <span>{status || 'Pending'}</span>
    </span>
  );
}
