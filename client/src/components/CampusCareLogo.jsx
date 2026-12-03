import React from 'react';

export default function CampusCareLogo({ size = 'md' }) {
  const iconBox = size === 'lg' ? 'w-11 h-11 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const textSize = size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconBox} relative flex items-center justify-center bg-white/10 backdrop-blur-xl border border-violet-300/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_24px_-4px_rgba(139,92,246,0.6)] overflow-hidden`}
      >
        <div
          className="absolute inset-0 opacity-35 pointer-events-none"
          style={{
            background:
              'linear-gradient(135deg, rgba(167,139,250,0.45) 0%, transparent 50%, rgba(192,132,252,0.55) 100%)'
          }}
        />
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6 relative z-10"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ccGrad" x1="4" y1="8" x2="36" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DDD6FE" />
              <stop offset="50%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
          </defs>
          {/* Outer C */}
          <path
            d="M25.5 10.5C23.6 8.9 21.1 8 18.4 8C12.1 8 7 13.4 7 20C7 26.6 12.1 32 18.4 32C21.1 32 23.6 31.1 25.5 29.5"
            stroke="url(#ccGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Inner interlocking C */}
          <path
            d="M32.5 14.2C31.1 12.8 29.1 12 26.9 12C22.3 12 18.5 15.6 18.5 20C18.5 24.4 22.3 28 26.9 28C29.1 28 31.1 27.2 32.5 25.8"
            stroke="url(#ccGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <span className={`${textSize} font-bold tracking-tight text-white`}>
        CampusCare
      </span>
    </div>
  );
}
