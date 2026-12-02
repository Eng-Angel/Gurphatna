"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SKY_MEMORIES, type SkyMemory } from "@/data/skyMemories";
import { COPY } from "@/data/copy";
import { ar } from "@/data/time";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BG_STARS = (() => {
  const rand = mulberry32(20250825);
  return Array.from({ length: 80 }, (_, i) => ({
    id: i,
    x: rand() * 100,
    y: rand() * 78,
    size: 0.8 + rand() * 1.9,
    delay: rand() * 4,
    duration: 2.2 + rand() * 2.6,
  }));
})();

export default function NightSky() {
  const unlock = useStore((s) => s.unlock);
  const discover = useStore((s) => s.discover);
  const reduced = useReducedMotion() ?? false;
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const [active, setActive] = useState<SkyMemory | null>(null);

  useEffect(() => {
    if (seen.size === SKY_MEMORIES.length) unlock("sky_complete");
  }, [seen, unlock]);

  const open = (m: SkyMemory) => {
    setActive(m);
    discover(`sky:${m.id}`);
    playSfx("twinkle");
    setSeen((prev) => {
      if (prev.has(m.id)) return prev;
      const next = new Set(prev);
      next.add(m.id);
      return next;
    });
  };

  const linePoints = useMemo(
    () => SKY_MEMORIES.map((m) => `${m.x},${m.y}`).join(" "),
    [],
  );

  const allSeen = seen.size === SKY_MEMORIES.length;

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl ring-1 ring-paper/10 sm:aspect-[16/10]">
        {/* السماء */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050817_0%,#111a3f_35%,#2a2058_60%,#5a2f63_82%,#8a4a63_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_18%,rgba(191,156,255,.28),transparent_65%)]" />

        {/* نجوم الخلفية */}
        {BG_STARS.map((s) => (
          <span
            key={s.id}
            className="absolute rounded-full bg-paper"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              opacity: 0.7,
              animation: reduced ? undefined : `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
            }}
            aria-hidden
          />
        ))}

        {/* القمر */}
        <div className="absolute right-[12%] top-[12%] h-12 w-12 rounded-full bg-[#fff3d2] shadow-[0_0_40px_14px_rgba(255,236,190,.35)] sm:h-16 sm:w-16" aria-hidden>
          <span className="absolute left-2 top-2 h-2 w-2 rounded-full bg-[#e9d9b0]/60" />
          <span className="absolute bottom-3 right-3 h-3 w-3 rounded-full bg-[#e9d9b0]/40" />
        </div>

        {/* تلال بعيدة */}
        <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-1/3 w-full" aria-hidden>
          <path d="M0 22 L14 13 L26 20 L40 9 L55 21 L70 12 L84 19 L100 11 L100 30 L0 30 Z" fill="#120f26" opacity="0.85" />
          <path d="M0 27 L18 19 L34 25 L52 17 L70 26 L86 20 L100 25 L100 30 L0 30 Z" fill="#0a0817" />
        </svg>

        {/* كوكبة خفيفة */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          <polyline points={linePoints} fill="none" stroke="rgba(232,192,122,.16)" strokeWidth="0.25" strokeDasharray="1.5 1.5" />
          <path
            d="M50 34 C44 26 30 30 30 42 C30 54 50 66 50 66 C50 66 70 54 70 42 C70 30 56 26 50 34 Z"
            fill="none"
            stroke="rgba(232,192,122,.08)"
            strokeWidth="0.35"
          />
        </svg>

        {/* نجوم الذكريات */}
        {SKY_MEMORIES.map((m) => {
          const isSeen = seen.has(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => open(m)}
              aria-label={m.title}
              title={m.title}
              className="group absolute z-10 grid -translate-x-1/2 -translate-y-1/2 place-items-center"
              style={{ left: `${m.x}%`, top: `${m.y}%` }}
            >
              <span
                className={`absolute h-10 w-10 rounded-full ${
                  isSeen ? "bg-gold/20" : "bg-paper/15"
                } ${reduced ? "" : "animate-pulse-ring"}`}
                aria-hidden
              />
              <span
                className={`relative block h-2.5 w-2.5 rounded-full transition group-hover:scale-150 ${
                  isSeen
                    ? "bg-gold-light shadow-[0_0_16px_6px_rgba(232,192,122,.7)]"
                    : "bg-paper shadow-[0_0_14px_5px_rgba(246,236,214,.55)]"
                }`}
                aria-hidden
              />
              <span className="pointer-events-none absolute top-6 whitespace-nowrap rounded-full bg-night/80 px-2 py-0.5 font-ui text-[9px] text-paper opacity-0 transition group-hover:opacity-100">
                {m.title}
              </span>
            </button>
          );
        })}

        <div className="absolute left-3 top-3 z-20 rounded-full bg-night/55 px-3 py-1 font-ui text-[10px] text-paper/80 backdrop-blur">
          {COPY.features.sky.progress(seen.size, SKY_MEMORIES.length)}
        </div>

        <AnimatePresence>
          {active && (
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="absolute inset-x-3 bottom-3 z-20 max-h-[70%] overflow-y-auto rounded-2xl bg-[#fbf4e4]/95 p-4 text-right text-ink shadow-2xl ring-1 ring-gold/30 backdrop-blur sm:inset-x-6 sm:bottom-6 sm:p-5"
              dir="rtl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-ui text-[10px] tracking-[0.25em] text-earth/45">نجمة ذكرى</p>
                  <h3 className="font-title text-2xl text-earth">{active.title}</h3>
                  {active.date && <p className="font-ui text-[11px] text-earth/55">{active.date}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  aria-label={COPY.features.sky.close}
                  className="grid h-8 w-8 place-items-center rounded-full bg-earth/10 text-earth transition hover:bg-earth/20"
                >
                  ✕
                </button>
              </div>
              {active.photo && (
                <img
                  src={active.photo}
                  alt=""
                  className="mt-3 max-h-40 w-full rounded-xl object-cover ring-1 ring-earth/10"
                  loading="lazy"
                />
              )}
              <p className="mt-2 font-poem text-base leading-8 text-ink/85">{active.text}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-ui text-xs text-paper/60">{COPY.features.sky.hint}</p>
        <span className={`rounded-full px-3 py-1 font-ui text-[11px] ${allSeen ? "bg-mint/15 text-mint ring-1 ring-mint/30" : "bg-paper/10 text-paper/70"}`}>
          {allSeen ? COPY.features.sky.done : COPY.features.sky.progress(seen.size, SKY_MEMORIES.length)}
        </span>
      </div>

      <p className="text-center font-ui text-[10px] text-paper/35">{ar(SKY_MEMORIES.length)} نجوم · كل نجمة ذكرى</p>
    </div>
  );
}
