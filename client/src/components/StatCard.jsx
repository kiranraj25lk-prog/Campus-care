import React from 'react';

export default function StatCard({ title, value, icon: Icon, color = 'blue', subtext }) {
  const colorMap = {
    blue: {
      bg: 'bg-sky-400/15',
      text: 'text-sky-300',
      border: 'border-sky-400/30'
    },
    amber: {
      bg: 'bg-amber-400/15',
      text: 'text-amber-300',
      border: 'border-amber-400/30'
    },
    indigo: {
      bg: 'bg-indigo-400/15',
      text: 'text-indigo-300',
      border: 'border-indigo-400/30'
    },
    emerald: {
      bg: 'bg-emerald-400/15',
      text: 'text-emerald-300',
      border: 'border-emerald-400/30'
    },
    rose: {
      bg: 'bg-rose-400/15',
      text: 'text-rose-300',
      border: 'border-rose-400/30'
    },
    orange: {
      bg: 'bg-orange-400/15',
      text: 'text-orange-300',
      border: 'border-orange-400/30'
    }
  };

  const current = colorMap[color] || colorMap.blue;

  return (
    <div className="liquid-glass-card rounded-2xl p-5 transition-all hover:border-sky-400/40">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-300/80">
          {title}
        </span>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${current.bg} ${current.text} ${current.border}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-white tracking-tight">
          {value !== undefined ? value : 0}
        </span>
        {subtext && (
          <span className="text-xs text-slate-400 font-medium">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
}
