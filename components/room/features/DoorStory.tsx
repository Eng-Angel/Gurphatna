"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { COPY } from "@/data/copy";
import { FEATURE_HINT_ORDER, HOTSPOTS, type HotspotId } from "@/data/hotspots";
import { ar } from "@/data/time";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";

const STORAGE_KEY = "ghurfatna-white-page";

export default function DoorStory({ onNavigate }: { onNavigate?: (id: HotspotId) => void }) {
  const achievements = useStore((s) => s.achievements);
  const unlock = useStore((s) => s.unlock);
  const [line, setLine] = useState("");
  const [saved, setSaved] = useState(false);

  const found = useMemo(
    () => new Set(FEATURE_HINT_ORDER.filter((id) => achievements.includes(`found_${id}`))),
    [achievements],
  );
  const remaining = FEATURE_HINT_ORDER.filter((id) => !found.has(id));
  const complete = remaining.length === 0;

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setLine(stored);
      setSaved(true);
    }
  }, []);

  useEffect(() => {
    if (complete) unlock("all_found");
  }, [complete, unlock]);

  const save = () => {
    const trimmed = line.trim();
    if (!trimmed) return;
    localStorage.setItem(STORAGE_KEY, trimmed);
    setSaved(true);
    playSfx("ding");
  };

  if (!complete) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex max-w-xs flex-col items-center">
          <motion.div
            className="relative h-56 w-40 overflow-hidden rounded-t-[5rem] border-4 border-[#5a3028] bg-gradient-to-b from-[#8a513c] to-[#6a3a2c] shadow-[inset_0_0_0_3px_rgba(255,213,142,.14),0_18px_40px_-16px_rgba(0,0,0,.7)]"
            animate={{ rotate: [0, -0.6, 0.6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="absolute inset-3 rounded-t-[4.4rem] border border-[#4a261f]/60" />
            <div className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-gold/40 bg-[#3a1f1a] shadow-inner">
              <span className="absolute left-1/2 top-1/2 h-4 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/80" />
            </div>
            <div className="absolute bottom-8 left-1/2 h-8 w-1.5 -translate-x-1/2 rounded-full bg-gold/70" />
            <div className="pointer-events-none absolute inset-x-6 bottom-0 h-1/2 bg-gradient-to-t from-gold/15 to-transparent" />
          </motion.div>
          <p className="mt-4 font-ui text-[11px] text-earth/55">{COPY.features.door.progress(found.size, FEATURE_HINT_ORDER.length)}</p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-earth/10">
            <div
              className="h-full rounded-full bg-gradient-to-l from-gold to-rose transition-[width] duration-700"
              style={{ width: `${(found.size / FEATURE_HINT_ORDER.length) * 100}%` }}
            />
          </div>
        </div>

        <div>
          <h3 className="font-title text-2xl text-earth">{COPY.features.door.lockedTitle}</h3>
          <p className="mx-auto mt-1 max-w-sm font-poem text-base leading-8 text-ink/75">{COPY.features.door.lockedBody}</p>
        </div>

        <div className="rounded-2xl bg-earth/[0.05] p-3 ring-1 ring-earth/10">
          <p className="mb-2 font-ui text-[11px] text-earth/60">{COPY.features.door.remaining}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {remaining.map((id) => {
              const h = HOTSPOTS.find((x) => x.id === id);
              if (!h) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate?.(id)}
                  className="rounded-full bg-white/60 px-3 py-1.5 font-ui text-[11px] text-earth ring-1 ring-earth/15 transition hover:bg-white hover:ring-gold/40 active:scale-95"
                >
                  {h.icon} {h.short}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 text-center">
      <div className="relative mx-auto flex max-w-xs flex-col items-center">
        <motion.div
          className="relative h-52 w-40 overflow-hidden rounded-t-[5rem] border-4 border-[#5a3028] bg-gradient-to-b from-[#f6e2b5] via-[#f3c98c] to-[#d99a68] shadow-[0_0_60px_-10px_rgba(246,214,150,.8)]"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,.9),transparent_60%)]" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-gold/30 to-transparent" />
          <motion.div
            className="absolute inset-0"
            animate={{ opacity: [0.55, 0.95, 0.55] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            style={{ background: "radial-gradient(circle at 50% 30%, rgba(255,255,255,.65), transparent 55%)" }}
          />
        </motion.div>
        <span className="mt-3 text-2xl" aria-hidden>✨</span>
      </div>

      <div>
        <h3 className="font-title text-3xl text-earth">{COPY.features.door.openTitle}</h3>
        <p className="mx-auto mt-2 max-w-sm font-poem text-lg leading-8 text-ink/80">{COPY.features.door.openBody}</p>
      </div>

      <div className="rounded-2xl bg-white/60 p-4 text-right ring-1 ring-earth/10">
        <label htmlFor="white-page" className="font-ui text-xs text-earth/65">
          {COPY.features.door.prompt}
        </label>
        <textarea
          id="white-page"
          value={line}
          onChange={(e) => {
            setLine(e.target.value);
            setSaved(false);
          }}
          placeholder={COPY.features.door.placeholder}
          rows={3}
          className="mt-2 w-full resize-none rounded-xl border border-earth/15 bg-[#fffaf0] p-3 font-poem text-lg leading-8 text-ink outline-none placeholder:text-earth/30 focus:border-gold/60"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={save}
            disabled={!line.trim()}
            className="rounded-full bg-gradient-to-b from-[#d9a94f] to-[#b47d27] px-5 py-2 font-ui text-sm text-ink shadow transition active:scale-95 disabled:opacity-40"
          >
            {saved ? COPY.features.door.saved : COPY.features.door.save}
          </button>
          {saved && (
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY);
                setLine("");
                setSaved(false);
              }}
              className="rounded-full px-3 py-2 font-ui text-[11px] text-earth/50 transition hover:text-earth"
            >
              {COPY.features.door.reset}
            </button>
          )}
        </div>
      </div>

      <p className="font-ui text-[10px] text-earth/40">{ar(found.size)} / {ar(FEATURE_HINT_ORDER.length)} أركان · الفصل الجاي بدأ 🤍</p>
    </div>
  );
}
