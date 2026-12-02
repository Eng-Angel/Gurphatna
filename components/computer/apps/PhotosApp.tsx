"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MEMORIES } from "@/data/memories";
import { OUR_SONGS } from "@/data/music";
import { ar } from "@/data/time";
import type { AppProps } from "@/lib/computer/appTypes";
import { playSfx } from "@/lib/sound";

/**
 * تطبيق الصور — بيعرض نفس مجموعة الذكريات اللي على حيطة الغرفة،
 * بنفس الملفات الأصلية من غير أي ضغط أو إعادة ترميز.
 */
export default function PhotosApp({ maximized, onRequestMaximize }: AppProps) {
  const items = useMemo(() => MEMORIES.filter((item) => item.type === "photo"), []);
  const [active, setActive] = useState(0);
  const [full, setFull] = useState(false);
  const [broken, setBroken] = useState<Record<string, boolean>>({});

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
    setBroken({});
  }, []);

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
    if (!item) return;
    // تحميل مسبق للصورة اللي بعدها عشان التنقل يبقى سلس.
    const next = items[(active + 1) % Math.max(1, items.length)];
    if (next && next.src !== item.src) {
      const img = new Image();
      img.src = next.src;
    }
  }, [active, item, items]);

  const go = (dir: number) => {
    if (items.length === 0) return;
    playSfx("click-soft");
    setActive((current) => (current + dir + items.length) % items.length);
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

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(-1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(1);
      } else if (event.key === "Escape" && full) {
        event.stopPropagation();
        setFull(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [full, items.length]);

  if (!item) {
    return (
      <div className="grid h-full place-items-center p-8 text-center">
        <p className="font-ui text-sm text-night/60">لسه مفيش صور…</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#f4eee2] text-ink" dir="rtl">
      <div className="relative min-h-0 flex-1 bg-[#161020]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="absolute inset-0 grid place-items-center p-3"
          >
            {broken[item.id] ? (
              <p className="rounded-xl bg-white/5 px-5 py-4 font-ui text-xs text-paper/70">
                الصورة مش موجودة دلوقتي — جرّبي التانية.
              </p>
            ) : (
              <img
                src={item.src}
                alt={item.caption}
                className="max-h-full max-w-full rounded-lg object-contain shadow-[0_18px_50px_rgba(0,0,0,.5)]"
                onError={() => setBroken((prev) => ({ ...prev, [item.id]: true }))}
                draggable={false}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="الصورة اللي بعدها"
              className="absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-2xl text-white backdrop-blur-sm transition hover:bg-black/65 active:scale-90"
            >
              ›
            </button>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="الصورة اللي قبلها"
              className="absolute top-1/2 left-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-2xl text-white backdrop-blur-sm transition hover:bg-black/65 active:scale-90"
            >
              ‹
            </button>
          </>
        )}

        <div className="absolute top-2.5 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playSfx("click-soft");
              setFull((value) => !value);
            }}
            className={`rounded-full px-3 py-1 font-ui text-[10px] backdrop-blur-sm transition ${
              full ? "bg-white text-night" : "bg-black/45 text-white hover:bg-black/65"
            }`}
          >
            {full ? "اقفلي العرض" : "عرض كامل"}
          </button>
          {!maximized && (
            <button
              type="button"
              onClick={onRequestMaximize}
              className="rounded-full bg-black/45 px-3 py-1 font-ui text-[10px] text-white backdrop-blur-sm transition hover:bg-black/65"
            >
              كبّري النافذة
            </button>
          )}
        </div>

        <span className="absolute bottom-2.5 left-3 rounded-full bg-black/45 px-2.5 py-1 font-ui text-[10px] text-white/90 backdrop-blur-sm">
          {ar(active + 1)} / {ar(items.length)}
        </span>
      </div>

      {!full && (
        <div className="shrink-0 border-t border-black/10 bg-[#efe7d7] px-3 py-2">
          <p className="truncate text-center font-poem text-base leading-7 text-ink">{item.caption}</p>
          {item.date && <p className="text-center font-ui text-[10px] text-ink/50">{item.date}</p>}

          {song && (
            <div className="mt-2 flex items-center gap-2 rounded-xl bg-black/5 px-2.5 py-1.5 ring-1 ring-black/5">
              <button
                type="button"
                onClick={toggleSong}
                aria-label={songPlaying ? "وقفي موسيقى الصور" : "شغلي موسيقى الصور"}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/20 text-sm text-ink ring-1 ring-gold/30 transition hover:bg-gold/30 active:scale-90"
              >
                <span aria-hidden>{songPlaying ? "⏸" : "▶"}</span>
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate font-ui text-[11px] text-ink/80" data-photos-now-playing>
                  {song.title}
                  <span className="text-ink/45"> — {song.artist}</span>
                </p>
                <p className="font-ui text-[9px] text-ink/40">
                  موسيقى الصور · {ar(songIndex + 1)} / {ar(songCount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => skipSong(-1)}
                disabled={songCount < 2}
                aria-label="الأغنية اللي قبلها"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-black/5 text-base text-ink/65 transition hover:bg-black/10 active:scale-90 disabled:opacity-30"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => skipSong(1)}
                disabled={songCount < 2}
                aria-label="الأغنية اللي بعدها"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-black/5 text-base text-ink/65 transition hover:bg-black/10 active:scale-90 disabled:opacity-30"
              >
                ›
              </button>
            </div>
          )}

          {songError && (
            <p className="mt-1.5 text-center font-ui text-[10px] text-rose-soft">
              ملف الأغنية مش موجود في public/music — اتأكدي إنه اتحمّل.
            </p>
          )}

          <div className="no-scrollbar mt-1.5 flex gap-2 overflow-x-auto pb-0.5">
            {items.map((entry, index) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  playSfx("click-soft");
                  setActive(index);
                }}
                aria-label={`صورة ${ar(index + 1)}`}
                className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg ring-2 transition ${
                  index === active ? "ring-gold" : "ring-transparent opacity-75 hover:opacity-100"
                }`}
              >
                <img src={entry.src} alt="" className="h-full w-full object-cover" draggable={false} />
              </button>
            ))}
          </div>
        </div>
      )}

      {song && (
        <audio
          ref={songRef}
          src={song.src}
          preload="metadata"
          data-photos-audio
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
