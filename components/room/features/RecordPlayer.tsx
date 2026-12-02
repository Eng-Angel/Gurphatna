"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { COPY } from "@/data/copy";
import { OUR_SONGS } from "@/data/music";
import { ar, ar2 } from "@/data/time";
import { pauseAmbient, resumeAmbient } from "@/lib/sound";

function fmt(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "٠٠:٠٠";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${ar2(m)}:${ar2(s)}`;
}

export default function RecordPlayer() {
  const reduced = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  // نسخة من حالة التشغيل للاستخدام جوه الـeffects (من غير ما نعيد تشغيلها).
  const playingRef = useRef(false);

  const count = OUR_SONGS.length;
  const track = OUR_SONGS[index] ?? OUR_SONGS[0]!;

  const setPlay = (value: boolean) => {
    playingRef.current = value;
    setPlaying(value);
  };

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = 1;
    return () => {
      audioRef.current?.pause();
      resumeAmbient();
    };
  }, []);

  // لما الأغنية تتغيّر: لو كنا بنشتغل نكمّل تشغيل تلقائي، ولو متوقفين نفضل ساكتين.
  useEffect(() => {
    if (!playingRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    pauseAmbient();
    audio.play().catch(() => {
      setPlay(false);
      resumeAmbient();
    });
  }, [index]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playingRef.current) {
      audio.pause();
      setPlay(false);
      return;
    }
    try {
      pauseAmbient();
      await audio.play();
      setPlay(true);
      setError(false);
    } catch {
      setError(true);
      setPlay(false);
    }
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (rect.right - e.clientX) / rect.width));
    audio.currentTime = ratio * duration;
    setCurrent(audio.currentTime);
  };

  /** تبديل الأغنية من غير ما نغيّر حالة التشغيل (زرار قبل/بعد). */
  const skip = (delta: number) => {
    if (count < 2) return;
    setError(false);
    setCurrent(0);
    setDuration(0);
    setIndex((value) => (value + delta + count) % count);
  };

  /** اختيار أغنية من القائمة = تشغيلها (ولو هي الشغّالة بالفعل بنوقف/نكمل). */
  const playTrack = (next: number) => {
    if (next === index) {
      void toggle();
      return;
    }
    setError(false);
    setCurrent(0);
    setDuration(0);
    setPlay(true);
    setIndex(next);
  };

  const pct = duration ? (current / duration) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="relative mx-auto flex max-w-sm items-center justify-center">
        <div
          className="pointer-events-none absolute h-52 w-52 rounded-full bg-gold/15 blur-2xl"
          aria-hidden
        />

        <div className="relative h-40 w-40 sm:h-48 sm:w-48">
          <div
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#3b3350,#15111f_60%,#0b0912)] shadow-[0_18px_50px_-12px_rgba(0,0,0,.9),inset_0_0_0_2px_rgba(255,255,255,.06)]"
            style={{
              animation: "spin-slow 9s linear infinite",
              animationPlayState: playing && !reduced ? "running" : "paused",
            }}
            aria-hidden
          >
            {[86, 72, 58, 44].map((s) => (
              <span
                key={s}
                className="absolute left-1/2 top-1/2 rounded-full border border-paper/10"
                style={{ width: `${s}%`, height: `${s}%`, transform: "translate(-50%,-50%)" }}
              />
            ))}
            <span className="absolute left-1/2 top-1/2 grid h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-[#d9a94f] to-[#a46f22] text-center shadow-inner">
              <span className="px-1 font-title text-[11px] leading-tight text-[#2a1b12]">كوكا<br />♥<br />لوزة</span>
            </span>
            <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-night" />
          </div>

          {/* الذراع */}
          <motion.div
            className="absolute -left-2 top-2 h-24 w-2 origin-top rounded-full bg-gradient-to-b from-paper/80 to-paper/30 shadow"
            animate={{ rotate: playing ? 22 : 6 }}
            transition={{ type: "spring", stiffness: 90, damping: 14 }}
            aria-hidden
          >
            <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-gold shadow" />
          </motion.div>
        </div>

        {playing && (
          <div className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-end gap-1" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={i}
                className="w-1 rounded-full bg-gold-light/80"
                animate={reduced ? undefined : { height: [6, 16, 9, 20, 7] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
                style={{ height: 8 }}
              />
            ))}
          </div>
        )}
      </div>

      {/* العنوان موجود في هيدر الـoverlay — هنا بنعرض الحالة واللي شغّال. */}
      <div className="text-center">
        <p className="font-poem text-base text-paper/65">{COPY.features.record.note}</p>
        <p className="mt-1.5 font-ui text-xs text-gold-light" aria-live="polite" data-now-playing>
          {track.title}
          <span className="text-paper/45"> — {track.artist}</span>
        </p>
      </div>

      <div className="rounded-2xl bg-paper/[0.06] p-4 ring-1 ring-paper/10">
        <div
          role="slider"
          tabIndex={0}
          aria-label="موضع الأغنية"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(current)}
          onClick={seek}
          onKeyDown={(e) => {
            const audio = audioRef.current;
            if (!audio) return;
            if (e.key === "ArrowLeft") audio.currentTime = Math.min(duration, audio.currentTime + 5);
            if (e.key === "ArrowRight") audio.currentTime = Math.max(0, audio.currentTime - 5);
          }}
          className="group h-2 cursor-pointer overflow-hidden rounded-full bg-paper/15"
        >
          <div
            className="h-full rounded-full bg-gradient-to-l from-gold-light to-rose transition-[width] duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between font-ui text-[11px] text-paper/55">
          <span>{fmt(current)}</span>
          <span>{fmt(duration)}</span>
        </div>

        <div className="mt-3 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => skip(-1)}
            disabled={count < 2}
            aria-label="الأغنية اللي قبلها"
            className="grid h-10 w-10 place-items-center rounded-full bg-paper/10 text-paper/75 transition hover:bg-paper/20 active:scale-90 disabled:opacity-25"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
              <path d="M6 6h2v12H6z" />
              <path d="M20 6.4v11.2a.9.9 0 0 1-1.38.76L10 12.76a.9.9 0 0 1 0-1.52l8.62-5.6A.9.9 0 0 1 20 6.4z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? COPY.features.record.pause : COPY.features.record.play}
            className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-b from-[#e4b75f] to-[#b47d27] text-night shadow-[0_10px_30px_-10px_rgba(196,146,58,.9)] transition active:scale-95"
          >
            {playing ? (
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="mr-0.5 h-6 w-6" fill="currentColor" aria-hidden>
                <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10-6.5a1 1 0 0 0 0-1.72l-10-6.5A1 1 0 0 0 8 5.5z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => skip(1)}
            disabled={count < 2}
            aria-label="الأغنية اللي بعدها"
            className="grid h-10 w-10 place-items-center rounded-full bg-paper/10 text-paper/75 transition hover:bg-paper/20 active:scale-90 disabled:opacity-25"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
              <path d="M16 6h2v12h-2z" />
              <path d="M4 6.4v11.2a.9.9 0 0 0 1.38.76L14 12.76a.9.9 0 0 0 0-1.52L5.38 5.64A.9.9 0 0 0 4 6.4z" />
            </svg>
          </button>
        </div>
      </div>

      {/* قائمة الأغاني */}
      <div className="space-y-2" role="list" aria-label="قائمة الأغاني">
        {OUR_SONGS.map((song, i) => {
          const active = i === index;
          return (
            <button
              key={song.id}
              type="button"
              role="listitem"
              data-song={song.id}
              aria-pressed={active && playing}
              aria-label={`${active && playing ? "وقّفي" : "شغّلي"} ${song.title} — ${song.artist}`}
              onClick={() => playTrack(i)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start transition ${
                active
                  ? "bg-gold/15 ring-1 ring-gold/40"
                  : "bg-paper/[0.04] ring-1 ring-paper/10 hover:bg-paper/[0.08]"
              }`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-ui text-[11px] ${
                  active ? "bg-gold/25 text-gold-light" : "bg-paper/10 text-paper/60"
                }`}
                aria-hidden
              >
                {active && playing ? "♪" : ar(i + 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block truncate font-ui text-[13px] ${active ? "text-paper" : "text-paper/85"}`}>
                  {song.title}
                </span>
                <span className="block truncate font-ui text-[10px] text-paper/50">{song.artist}</span>
              </span>
              {active && (
                <span className="shrink-0 font-ui text-[9px] text-gold-light">
                  {playing ? "بتشتغل" : "متوقفة"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <p className="rounded-xl bg-rose/10 p-3 text-center font-ui text-xs text-rose-soft">
          {COPY.features.record.missing}
        </p>
      )}

      <audio
        ref={audioRef}
        src={track.src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onEnded={() => {
          setCurrent(0);
          if (count > 1) {
            // نكمّل على اللي بعدها (لو كانت الأخيرة بنرجع للأولى).
            setIndex((value) => (value + 1) % count);
            return;
          }
          setPlay(false);
          resumeAmbient();
        }}
        onError={() => setError(true)}
      />
    </div>
  );
}
