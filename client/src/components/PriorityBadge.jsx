import React from 'react';
import { AlertCircle, AlertTriangle, ArrowDown, Flame, Minus } from 'lucide-react';

export default function PriorityBadge({ priority = 'Medium', size = 'sm' }) {
  const normalized = String(priority || 'Medium');

  let styleObj = {
    backgroundColor: 'var(--status-warning-bg)',
    color: 'var(--status-warning-text)',
    borderColor: 'var(--status-warning-border)'
  };
  let Icon = Minus;

  if (normalized === 'Critical') {
    styleObj = {
      backgroundColor: 'rgba(239, 68, 68, 0.18)',
      color: '#f87171',
      borderColor: 'rgba(239, 68, 68, 0.45)'
    };
    Icon = Flame;
  } else if (normalized === 'High') {
    styleObj = {
      backgroundColor: 'var(--status-error-bg)',
      color: 'var(--status-error-text)',
      borderColor: 'var(--status-error-border)'
    };
    Icon = AlertCircle;
  } else if (normalized === 'Medium') {
    styleObj = {
      backgroundColor: 'var(--status-warning-bg)',
      color: 'var(--status-warning-text)',
      borderColor: 'var(--status-warning-border)'
    };
    Icon = AlertTriangle;
  } else if (normalized === 'Low') {
    styleObj = {
      backgroundColor: 'var(--surface-glass)',
      color: 'var(--text-secondary)',
      borderColor: 'var(--border-subtle)'
    };
    Icon = ArrowDown;
  }

  const sizeClasses = size === 'lg' ? 'px-3.5 py-1.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      style={styleObj}
      className={`inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md font-medium ${sizeClasses}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{normalized}</span>
    </span>
  );
}
