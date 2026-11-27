"use client";

import { COPY } from "@/data/copy";

type Props = {
  found: number;
  total: number;
  onClick: () => void;
};

export default function AchievementCounter({ found, total, onClick }: Props) {
  const R = 16;
  const C = 2 * Math.PI * R;
  const pct = total ? Math.min(1, found / total) : 0;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={COPY.counter.label(found, total)}
      aria-haspopup="dialog"
      title={COPY.counter.label(found, total)}
      className="glass group flex items-center gap-2 rounded-full py-1 pl-3 pr-1 text-paper shadow-lg transition hover:border-gold/40 hover:bg-night/80 active:scale-[0.98]"
      dir="rtl"
    >
      <span className="relative grid h-9 w-9 place-items-center">
        <svg viewBox="0 0 40 40" className="h-9 w-9 -rotate-90" aria-hidden>
          <circle cx="20" cy="20" r={R} fill="none" stroke="rgba(246,236,214,0.16)" strokeWidth="3.5" />
          <circle
            cx="20"
            cy="20"
            r={R}
            fill="none"
            stroke="url(#counterGold)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - pct)}
            style={{ transition: "stroke-dashoffset .7s cubic-bezier(.22,.61,.36,1)" }}
          />
          <defs>
            <linearGradient id="counterGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f3d9a0" />
              <stop offset="100%" stopColor="#c4923a" />
            </linearGradient>
          </defs>
        </svg>
        <span className="absolute font-ui text-[10px] text-paper/90">
          {found.toLocaleString("ar-EG")}
        </span>
      </span>
      <span className="hidden font-ui text-xs text-paper/85 sm:inline">
        {COPY.counter.label(found, total)}
      </span>
      <span className="font-ui text-xs text-paper/85 sm:hidden">
        {COPY.counter.compact(found, total)}
      </span>
    </button>
  );
}
