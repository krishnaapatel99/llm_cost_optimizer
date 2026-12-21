import { memo } from "react";

export const SpendChart = memo(function SpendChart() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#121615] p-5"
    >
      <div className="mb-4 flex items-center justify-between text-[11px] font-medium tracking-wide text-[#8d9891]">
        <span>API SPEND</span>
        <span className="text-emerald-300">TRENDING DOWN</span>
      </div>
      <svg viewBox="0 0 320 140" className="h-36 w-full" role="presentation">
        <defs>
          <linearGradient id="spend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[28, 60, 92, 124].map((y) => (
          <line
            key={y}
            x1="8"
            x2="312"
            y1={y}
            y2={y}
            stroke="rgba(255,255,255,0.06)"
          />
        ))}
        <path
          d="M8 36 C 48 40, 70 48, 100 58 S 160 78, 200 96 S 260 118, 312 124 L 312 140 L 8 140 Z"
          fill="url(#spend-fill)"
        />
        <path
          d="M8 36 C 48 40, 70 48, 100 58 S 160 78, 200 96 S 260 118, 312 124"
          fill="none"
          stroke="#34d399"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="312" cy="124" r="4" fill="#34d399" />
      </svg>
      <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-[#8d9891]">
        <span>Current</span>
        <span className="text-center">Optimized</span>
        <span className="text-right text-emerald-300">Lower spend</span>
      </div>
    </div>
  );
});
