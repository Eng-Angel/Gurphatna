"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CINEMA_MEMORIES, MEMORIES } from "@/data/memories";
import { COPY } from "@/data/copy";
import { useStore } from "@/lib/store";
import { ar } from "@/data/time";

export default function Gallery({ video = false }: { video?: boolean }) {
  const unlock = useStore((s) => s.unlock);
  const items = useMemo(() => (video ? CINEMA_MEMORIES : MEMORIES), [video]);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set());
  const [error, setError] = useState(false);

  const item = items[active];

  useEffect(() => {
    setError(false);
  }, [active]);

  useEffect(() => {
    if (items.length > 0 && seen.size === items.length) {
      unlock(video ? "watched_videos" : "saw_all_photos");
    }
  }, [items.length, seen, unlock, video]);

  const mark = (index: number) => {
    setSeen((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  };

  const go = (dir: number) => {
    if (items.length === 0) return;
    setActive((a) => (a + dir + items.length) % items.length);
  };

  if (!item) {
    return (
      <p className="rounded-2xl border border-dashed border-paper/20 bg-paper/5 p-6 text-center font-ui text-sm text-paper/70">
        {COPY.features.gallery.empty}
      </p>
    );
  }

  const allSeen = seen.size === items.length;

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl bg-black/50 ring-1 ring-paper/10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 1.01 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="grid min-h-[220px] place-items-center"
          >
            {error ? (
              <p className="px-6 py-10 text-center font-ui text-sm text-paper/70">{COPY.features.gallery.error}</p>
            ) : video ? (
              <video
                className="max-h-[52dvh] w-full bg-black"
                controls
                playsInline
                preload="metadata"
                poster={item.poster}
                onPlay={() => mark(active)}
                onError={() => setError(true)}
              >
                <source src={item.src} />
              </video>
            ) : (
              <img
                className="max-h-[52dvh] w-full object-contain"
                src={item.src}
                alt={item.caption}
                loading="eager"
                decoding="async"
                onLoad={() => mark(active)}
                onError={() => setError(true)}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={COPY.features.gallery.next}
              className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-night/70 text-xl text-paper backdrop-blur transition hover:bg-night/90 active:scale-90"
            >
              ›
            </button>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={COPY.features.gallery.prev}
              className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-night/70 text-xl text-paper backdrop-blur transition hover:bg-night/90 active:scale-90"
            >
              ‹
            </button>
          </>
        )}

        <span className="absolute right-2 top-2 rounded-full bg-night/70 px-2.5 py-1 font-ui text-[10px] text-paper/85 backdrop-blur">
          {ar(active + 1)} / {ar(items.length)}
        </span>
      </div>

      <div className="text-center">
        <p className="font-poem text-xl leading-8 text-paper">{item.caption}</p>
        {item.date && <p className="mt-1 font-ui text-xs text-paper/55">{item.date}</p>}
        {allSeen && (
          <p className="mt-2 inline-flex rounded-full bg-mint/15 px-3 py-1 font-ui text-[11px] text-mint ring-1 ring-mint/30">
            {video ? COPY.features.gallery.allVideos : COPY.features.gallery.allPhotos}
          </p>
        )}
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" dir="rtl">
        {items.map((x, i) => {
          const thumb = x.type === "video" ? x.poster : x.src;
          return (
            <button
              key={x.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`${x.type === "video" ? COPY.features.gallery.video : COPY.features.gallery.photo} ${ar(i + 1)}`}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl ring-2 transition ${
                i === active ? "ring-gold" : "ring-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {thumb ? (
                <img src={thumb} alt="" className="h-full w-full object-cover" loading="lazy" />
              ) : (
                <span className="grid h-full w-full place-items-center bg-paper/10 text-xl">🎬</span>
              )}
              {x.type === "video" && (
                <span className="absolute inset-0 grid place-items-center bg-black/25 text-lg text-paper">▶</span>
              )}
              {seen.has(i) && (
                <span className="absolute bottom-0.5 left-0.5 grid h-4 w-4 place-items-center rounded-full bg-mint text-[9px] text-night">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
