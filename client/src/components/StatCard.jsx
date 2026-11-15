import React from 'react';

export default function StatCard({ title, value, icon: Icon, color = 'blue', subtext }) {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50 dark:bg-blue-950/50',
      text: 'text-cobalt-600 dark:text-cobalt-400',
      border: 'border-blue-100 dark:border-blue-900'
    },
    amber: {
      bg: 'bg-amber-50 dark:bg-amber-950/50',
      text: 'text-amber-600 dark:text-amber-400',
      border: 'border-amber-100 dark:border-amber-900'
    },
    indigo: {
      bg: 'bg-indigo-50 dark:bg-indigo-950/50',
      text: 'text-indigo-600 dark:text-indigo-400',
      border: 'border-indigo-100 dark:border-indigo-900'
    },
    emerald: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/50',
      text: 'text-emerald-600 dark:text-emerald-400',
      border: 'border-emerald-100 dark:border-emerald-900'
    },
    rose: {
      bg: 'bg-rose-50 dark:bg-rose-950/50',
      text: 'text-rose-600 dark:text-rose-400',
      border: 'border-rose-100 dark:border-rose-900'
    },
    orange: {
      bg: 'bg-orange-50 dark:bg-orange-950/50',
      text: 'text-orange-600 dark:text-orange-400',
      border: 'border-orange-100 dark:border-orange-900'
    }
  };

  const current = colorMap[color] || colorMap.blue;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-soft hover:shadow-card transition-all">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </span>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${current.bg} ${current.text} ${current.border}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          {value !== undefined ? value : 0}
        </span>
        {subtext && (
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
}
