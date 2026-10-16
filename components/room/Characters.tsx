"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { playSfx } from "@/lib/sound";
import { COPY } from "@/data/copy";

const EXPRESSIONS = ["happy", "love", "angry"] as const;
type Who = "koka" | "loza";

function Heart({ dx }: { dx: number }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="pointer-events-none absolute left-1/2 top-1/3 h-5 w-5"
      initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
      animate={{ opacity: 0, x: dx, y: -90, scale: 1.15 }}
      transition={{ duration: 1.1, ease: "easeOut" }}
      aria-hidden
    >
      <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 5 6 5c2 0 3.4 1.1 4.2 2.4h3.6C14.6 6.1 16 5 18 5c3.3 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z" fill="#cf5878" />
    </motion.svg>
  );
}

function Character({ who, left, startAt, delay }: { who: Who; left: number; startAt: number; delay: number }) {
  const reduced = useReducedMotion();
  const [i, setI] = useState(startAt);
  const [hearts, setHearts] = useState<{ id: number; dx: number }[]>([]);
  const nextId = useRef(0);
  const expr = EXPRESSIONS[i % EXPRESSIONS.length] ?? "happy";

  function onTap() {
    const next = (i + 1) % EXPRESSIONS.length;
    setI(next);
    playSfx("click-soft");
    if (EXPRESSIONS[next] === "love") {
      const batch = [-26, 0, 26].map((dx) => ({ id: nextId.current++, dx }));
      setHearts((h) => [...h, ...batch]);
      setTimeout(() => setHearts((h) => h.filter((x) => !batch.some((b) => b.id === x.id))), 1200);
    }
  }

  return (
    <div className="absolute" style={{ left: `${left}%`, top: "63%", width: "11.5%" }}>
      <div
        aria-hidden
        className="absolute -bottom-[3%] left-1/2 h-[7%] w-[78%] -translate-x-1/2 rounded-[50%] bg-black/30 blur-[3px]"
      />
      <motion.button
        type="button"
        aria-label={who === "koka" ? COPY.characters.koka : COPY.characters.loza}
        onClick={onTap}
        className="relative block w-full cursor-pointer select-none"
        style={{ transformOrigin: "50% 100%" }}
        animate={reduced ? undefined : { scaleY: [1, 1.025, 1] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay }}
        whileTap={{ scale: 0.96 }}
      >
        {/* الثلاث تعبيرات متحمّلين مسبقًا — بنبدّل الشفافية بس */}
        {EXPRESSIONS.map((e, k) => (
          <img
            key={e}
            src={`/stickers/${who}-${e}.webp`}
            alt=""
            draggable={false}
            className={`${k === 0 ? "relative" : "absolute inset-0"} h-auto w-full transition-opacity duration-150`}
            style={{ opacity: e === expr ? 1 : 0 }}
          />
        ))}
        <AnimatePresence>
          {hearts.map((h) => (
            <Heart key={h.id} dx={h.dx} />
          ))}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

export default function Characters() {
  return (
    <>
      <Character who="koka" left={37} startAt={0} delay={0} />
      <Character who="loza" left={51} startAt={1} delay={0.9} />
    </>
  );
}
