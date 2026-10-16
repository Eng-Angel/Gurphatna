"use client";

import { COPY } from "@/data/copy";

export default function AchievementCounter({ found, total }: { found: number; total: number }) {
  const R = 16;
  const C = 2 * Math.PI * R;
  const pct = total ? found / total : 0;
  return (
    <div
      role="status"
      aria-label={COPY.counter.label(found, total)}
      className="fixed right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-30 flex items-center gap-2 rounded-full bg-night/70 py-1 pl-4 pr-1 text-paper backdrop-blur"
      dir="rtl"
    >
      <svg viewBox="0 0 40 40" className="h-9 w-9 -rotate-90" aria-hidden>
        <circle cx="20" cy="20" r={R} fill="none" stroke="rgba(246,236,214,0.2)" strokeWidth="4" />
        <circle
          cx="20" cy="20" r={R} fill="none" stroke="#c4923a" strokeWidth="4" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: "stroke-dashoffset .6s ease" }}
        />
      </svg>
      <span className="font-ui text-sm">{COPY.counter.label(found, total)}</span>
    </div>
  );
}
