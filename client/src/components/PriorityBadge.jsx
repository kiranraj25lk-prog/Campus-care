import React from 'react';
import { AlertCircle, AlertTriangle, ArrowDown } from 'lucide-react';

export default function PriorityBadge({ priority, size = 'sm' }) {
  let badgeStyle = 'bg-white/10 text-neutral-300 border-white/20';
  let Icon = ArrowDown;

  if (priority === 'High') {
    badgeStyle = 'bg-rose-500/15 text-rose-300 border-rose-400/30 font-medium';
    Icon = AlertCircle;
  } else if (priority === 'Medium') {
    badgeStyle = 'bg-amber-500/15 text-amber-300 border-amber-400/30 font-medium';
    Icon = AlertTriangle;
  }

  const sizeClasses = size === 'lg' ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md ${badgeStyle} ${sizeClasses}`}>
      <Icon className="w-3.5 h-3.5" />
      {priority || 'Medium'}
    </span>
  );
}
