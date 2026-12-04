import React from 'react';
import { AlertCircle, AlertTriangle, ArrowDown } from 'lucide-react';

export default function PriorityBadge({ priority, size = 'sm' }) {
  let styleObj = {
    backgroundColor: 'var(--surface-glass)',
    color: 'var(--text-secondary)',
    borderColor: 'var(--border-subtle)'
  };
  let Icon = ArrowDown;

  if (priority === 'High') {
    styleObj = {
      backgroundColor: 'var(--status-error-bg)',
      color: 'var(--status-error-text)',
      borderColor: 'var(--status-error-border)'
    };
    Icon = AlertCircle;
  } else if (priority === 'Medium') {
    styleObj = {
      backgroundColor: 'var(--status-warning-bg)',
      color: 'var(--status-warning-text)',
      borderColor: 'var(--status-warning-border)'
    };
    Icon = AlertTriangle;
  }

  const sizeClasses = size === 'lg' ? 'px-3.5 py-1.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      style={styleObj}
      className={`inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md font-medium ${sizeClasses}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {priority || 'Medium'}
    </span>
  );
}
