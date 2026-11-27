"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { COPY } from "@/data/copy";

export default function IntroScene({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  const ctaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => ctaRef.current?.focus(), 500);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-night px-4 py-6"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* خلفية الغرفة مموّهة */}
      <img
        src="/room/night.webp"
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-[3px]"
        draggable={false}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-night/80 via-night/60 to-night/95" aria-hidden />

      <button
        type="button"
        onClick={onDone}
        className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))] z-10 rounded-full bg-paper/10 px-4 py-2 font-ui text-xs text-paper/80 backdrop-blur transition hover:bg-paper/20"
      >
        {COPY.intro.skip}
      </button>

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={COPY.intro.title}
        dir="rtl"
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
      >
        <div className="paper-texture relative overflow-hidden rounded-[2rem] px-6 pb-7 pt-8 text-center text-ink shadow-2xl ring-1 ring-gold/30 sm:px-8">
          <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-rose/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-10 h-32 w-32 rounded-full bg-gold/15 blur-2xl" />

          <div className="relative mx-auto mb-3 flex h-24 items-end justify-center gap-1">
            <motion.img
              src="/stickers/koka-love.webp"
              alt=""
              className="h-24 w-auto drop-shadow-lg"
              draggable={false}
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 140, damping: 14 }}
            />
            <motion.img
              src="/stickers/loza-love.webp"
              alt=""
              className="h-24 w-auto drop-shadow-lg"
              draggable={false}
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 140, damping: 14 }}
            />
          </div>

          <p className="font-ui text-[11px] tracking-[0.3em] text-earth/55">GHURFATNA · غرفتنا</p>
          <h1 className="mt-1 font-title text-4xl leading-tight text-earth sm:text-5xl">{COPY.intro.title}</h1>
          <p className="mx-auto mt-2 max-w-xs font-poem text-lg leading-8 text-ink/80">{COPY.intro.subtitle}</p>

          <div className="mt-5 space-y-2 rounded-2xl bg-earth/[0.05] p-3 text-right ring-1 ring-earth/10">
            {COPY.intro.hints.map((h, i) => (
              <motion.p
                key={h.text}
                className="flex items-center gap-2 font-ui text-xs text-ink/75"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: reduced ? 0 : 0.45 + i * 0.12 }}
              >
                <span className="text-base" aria-hidden>{h.icon}</span>
                {h.text}
              </motion.p>
            ))}
          </div>

          <button
            ref={ctaRef}
            type="button"
            onClick={onDone}
            className="mt-6 w-full rounded-full bg-gradient-to-b from-[#d9a94f] to-[#b47d27] px-6 py-3.5 font-ui text-lg text-[#241a2e] shadow-[0_10px_30px_-10px_rgba(196,146,58,.8)] transition active:scale-[0.98]"
          >
            {COPY.intro.cta}
          </button>
          <p className="mt-3 font-ui text-[10px] text-earth/55">{COPY.intro.note}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
