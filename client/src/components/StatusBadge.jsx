import React from 'react';
import { Clock, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function StatusBadge({ status, showIcon = true, size = 'sm' }) {
  const normalized = String(status || 'pending').toLowerCase();

  let label = 'Pending';
  let styleObj = {
    backgroundColor: 'var(--status-error-bg)',
    color: 'var(--status-error-text)',
    borderColor: 'var(--status-error-border)'
  };
  let Icon = Clock;

  if (normalized === 'in_progress' || normalized === 'in progress') {
    label = 'In Progress';
    styleObj = {
      backgroundColor: 'var(--status-warning-bg)',
      color: 'var(--status-warning-text)',
      borderColor: 'var(--status-warning-border)'
    };
    Icon = RefreshCw;
  } else if (normalized === 'resolved') {
    label = 'Resolved';
    styleObj = {
      backgroundColor: 'var(--status-success-bg)',
      color: 'var(--status-success-text)',
      borderColor: 'var(--status-success-border)'
    };
    Icon = CheckCircle2;
  } else if (normalized === 'escalated') {
    label = 'Escalated';
    styleObj = {
      backgroundColor: 'var(--status-escalated-bg)',
      color: 'var(--status-escalated-text)',
      borderColor: 'var(--status-escalated-border)'
    };
    Icon = AlertTriangle;
  }

  const sizeClasses = size === 'lg'
    ? 'px-3.5 py-1.5 text-xs font-medium'
    : 'px-2.5 py-1 text-xs font-medium';

  return (
    <span
      style={styleObj}
      className={`inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md ${sizeClasses}`}
    >
      {showIcon && (
        <Icon className={`w-3.5 h-3.5 shrink-0 ${label === 'In Progress' ? 'animate-spin' : ''}`} />
      )}
      <span>{label}</span>
    </span>
  );
}
