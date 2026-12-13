import React from 'react';

export default function CampusCareLogo({ size = 'md' }) {
  const iconBox = size === 'lg' ? 'w-11 h-11 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const textSize = size === 'lg' ? 'text-lg sm:text-xl' : 'text-sm sm:text-base';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconBox} relative flex items-center justify-center bg-[var(--surface-glass)] backdrop-blur-xl border border-[var(--border-glow)] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] overflow-hidden`}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6 relative z-10 text-[var(--text-primary)]"
          aria-hidden="true"
        >
          {/* Clock tower spire */}
          <path
            d="M24 5V8.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Central clock tower */}
          <path
            d="M19 37V13.5C19 10.7 21.2 8.5 24 8.5C26.8 8.5 29 10.7 29 13.5V37"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Clock face */}
          <circle
            cx="24"
            cy="15"
            r="2.4"
            stroke="currentColor"
            strokeWidth="2"
          />
          {/* Central tower vertical pillar */}
          <path
            d="M24 21.5V37"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Left & right pitched roofs */}
          <path
            d="M6.5 23L19 18M41.5 23L29 18"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Left & right outer walls */}
          <path
            d="M9.5 22V37M38.5 22V37"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Left & right arched doorways */}
          <path
            d="M12.5 37V28.5C12.5 27 13.6 25.8 15 25.8C16.4 25.8 17.5 27 17.5 28.5V37"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M30.5 37V28.5C30.5 27 31.6 25.8 33 25.8C34.4 25.8 35.5 27 35.5 28.5V37"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Double base line */}
          <path
            d="M7 37H41M7 40.5H41"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <span className={`${textSize} font-semibold tracking-[0.16em] uppercase text-[var(--text-primary)]`}>
        CAMPUS CARE
      </span>
    </div>
  );
}
