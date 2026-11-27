"use client";

import { ACHIEVEMENTS } from "@/data/achievements";
import { COPY } from "@/data/copy";
import { ar } from "@/data/time";
import { useStore } from "@/lib/store";
import Overlay from "./Overlay";

const FUTURE_KEYS = new Set(["guestbook", "wish_added"]);

export default function AchievementsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const achievements = useStore((s) => s.achievements);
  const unlocked = new Set(achievements);
  const count = ACHIEVEMENTS.filter((a) => unlocked.has(a.key)).length;
  const pct = ACHIEVEMENTS.length ? (count / ACHIEVEMENTS.length) * 100 : 0;

  return (
    <Overlay
      open={open}
      onClose={onClose}
      title={COPY.panel.achievementsTitle}
      eyebrow={COPY.panel.achievementsSub}
      variant="night"
    >
      <div className="space-y-4">
        <div className="rounded-2xl bg-paper/[0.05] p-3.5 ring-1 ring-paper/10">
          <div className="flex items-center justify-between font-ui text-[11px] text-paper/60">
            <span>{COPY.panel.progress(count, ACHIEVEMENTS.length)}</span>
            <span>{ar(Math.round(pct))}٪</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper/10">
            <div
              className="h-full rounded-full bg-gradient-to-l from-gold-light to-rose transition-[width] duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <ul className="space-y-2">
          {ACHIEVEMENTS.map((a) => {
            const has = unlocked.has(a.key);
            const future = FUTURE_KEYS.has(a.key);
            return (
              <li
                key={a.key}
                className={`flex items-start gap-3 rounded-2xl border p-3 transition ${
                  has
                    ? "border-gold/30 bg-gold/[0.08]"
                    : "border-paper/10 bg-paper/[0.03]"
                }`}
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg ${
                    has ? "bg-gold/20 ring-1 ring-gold/30" : "bg-paper/[0.06] grayscale"
                  }`}
                  aria-hidden
                >
                  {has ? a.icon : "🔒"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`font-ui text-sm ${has ? "text-gold-light" : "text-paper/75"}`}>{a.title}</p>
                    {has && (
                      <span className="rounded-full bg-mint/15 px-2 py-0.5 font-ui text-[9px] text-mint">
                        {COPY.panel.unlocked}
                      </span>
                    )}
                    {!has && future && (
                      <span className="rounded-full bg-paper/10 px-2 py-0.5 font-ui text-[9px] text-paper/40">
                        قريبًا
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-poem text-[13px] leading-6 text-paper/55">{a.description}</p>
                  {!has && a.hint && (
                    <p className="mt-0.5 font-ui text-[10px] text-paper/35">تلميح: {a.hint}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Overlay>
  );
}
