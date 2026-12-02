"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CINEMA_MEMORIES, MEMORIES } from "@/data/memories";
import { OUR_SONGS } from "@/data/music";
import { COPY } from "@/data/copy";
import { useStore } from "@/lib/store";
import { ar } from "@/data/time";
import { playSfx } from "@/lib/sound";

export default function Gallery({ video = false }: { video?: boolean }) {
  const unlock = useStore((s) => s.unlock);
  const discover = useStore((s) => s.discover);
  const items = useMemo(() => (video ? CINEMA_MEMORIES : MEMORIES), [video]);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set());
  const [error, setError] = useState(false);

  const item = items[active];

  const [songIndex, setSongIndex] = useState(0);
  const [songPlaying, setSongPlaying] = useState(false);
  const [songError, setSongError] = useState(false);
  const songRef = useRef<HTMLAudioElement>(null);
  const songPlayingRef = useRef(false);
  const song = OUR_SONGS[songIndex] ?? OUR_SONGS[0];
  const songCount = OUR_SONGS.length;

  const setPlay = (value: boolean) => {
    songPlayingRef.current = value;
    setSongPlaying(value);
  };

  useEffect(() => {
    setError(false);
  }, [active]);

  useEffect(() => {
    return () => {
      songRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    if (!songPlayingRef.current) return;
    const audio = songRef.current;
    if (!audio) return;
    audio.play().catch(() => {
      setPlay(false);
      setSongError(true);
    });
  }, [songIndex]);

  useEffect(() => {
    if (!video) return;
    songRef.current?.pause();
    setPlay(false);
  }, [video]);

  useEffect(() => {
    // أول صورة بتتفتح بتتسجل كاكتشاف حتى لو الصورة لسه ما اتحمّلتش.
    if (item) discover(`${video ? "video" : "photo"}:${item.id}`);
  }, [discover, item, video]);

  useEffect(() => {
    if (items.length > 0 && seen.size === items.length) {
      unlock(video ? "watched_videos" : "saw_all_photos");
    }
  }, [items.length, seen, unlock, video]);

  const mark = (index: number) => {
    const entry = items[index];
    if (entry) discover(`${video ? "video" : "photo"}:${entry.id}`);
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

  const toggleSong = async () => {
    const audio = songRef.current;
    if (!audio) return;
    if (songPlayingRef.current) {
      audio.pause();
      setPlay(false);
      return;
    }
    try {
      await audio.play();
      setPlay(true);
      setSongError(false);
    } catch {
      setPlay(false);
      setSongError(true);
    }
  };

  const skipSong = (delta: number) => {
    if (songCount < 2) return;
    playSfx("click-soft");
    setSongError(false);
    setSongIndex((value) => (value + delta + songCount) % songCount);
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

      {!video && song && (
        <div className="flex items-center gap-2 rounded-2xl border border-paper/10 bg-paper/5 px-3 py-2">
          <button
            type="button"
            onClick={toggleSong}
            aria-label={songPlaying ? "وقفي أغاني الصور" : "شغلي أغاني الصور"}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold/20 text-sm text-paper ring-1 ring-gold/30 transition hover:bg-gold/30 active:scale-90"
          >
            <span aria-hidden>{songPlaying ? "⏸" : "▶"}</span>
          </button>
          <div className="min-w-0 flex-1 text-right">
            <p className="truncate font-ui text-xs text-paper/85" data-room-photos-now-playing>
              {song.title}
              <span className="text-paper/45"> — {song.artist}</span>
            </p>
            <p className="font-ui text-[10px] text-paper/45">
              أغاني الصور · {ar(songIndex + 1)} / {ar(songCount)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => skipSong(-1)}
            disabled={songCount < 2}
            aria-label="الأغنية اللي قبلها"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper/10 text-lg text-paper/70 transition hover:bg-paper/15 active:scale-90 disabled:opacity-30"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => skipSong(1)}
            disabled={songCount < 2}
            aria-label="الأغنية اللي بعدها"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper/10 text-lg text-paper/70 transition hover:bg-paper/15 active:scale-90 disabled:opacity-30"
          >
            ›
          </button>
        </div>
      )}

      {!video && songError && (
        <p className="text-center font-ui text-[11px] text-rose-soft">
          ملف الأغنية مش موجود في public/music — اتأكدي إنه اتحمّل.
        </p>
      )}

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

      {!video && song && (
        <audio
          ref={songRef}
          src={song.src}
          preload="metadata"
          data-room-photos-audio
          onEnded={() => {
            if (songCount > 1) {
              setSongIndex((value) => (value + 1) % songCount);
              return;
            }
            setPlay(false);
          }}
          onError={() => {
            setSongError(true);
            setPlay(false);
          }}
        />
      )}
    </div>
  );
}
