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

function Character({
  who,
  left,
  startAt,
  delay,
  onTap,
}: {
  who: Who;
  left: number;
  startAt: number;
  delay: number;
  onTap?: (who: Who) => void;
}) {
  const reduced = useReducedMotion();
  const [i, setI] = useState(startAt);
  const [hearts, setHearts] = useState<{ id: number; dx: number }[]>([]);
  const nextId = useRef(0);
  const expr = EXPRESSIONS[i % EXPRESSIONS.length] ?? "happy";

  function handleTap() {
    const next = (i + 1) % EXPRESSIONS.length;
    setI(next);
    playSfx("click-soft");
    onTap?.(who);
    if (EXPRESSIONS[next] === "love") {
      const batch = [-26, 0, 26].map((dx) => ({ id: nextId.current++, dx }));
      setHearts((h) => [...h, ...batch]);
      setTimeout(() => setHearts((h) => h.filter((x) => !batch.some((b) => b.id === x.id))), 1200);
    }
  }

  return (
    <div className="character group absolute z-10" style={{ left: `${left}%` }}>
      <div
        aria-hidden
        className="absolute -bottom-[4%] left-1/2 h-[6%] w-[80%] -translate-x-1/2 rounded-[50%] bg-black/30 blur-[4px]"
      />
      <motion.button
        type="button"
        aria-label={who === "koka" ? COPY.characters.koka : COPY.characters.loza}
        onClick={handleTap}
        className="relative block w-full cursor-pointer select-none drop-shadow-[0_10px_18px_rgba(0,0,0,.35)]"
        style={{ transformOrigin: "50% 100%" }}
        animate={reduced ? undefined : { scaleY: [1, 1.025, 1], y: [0, -2, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay }}
        whileTap={{ scale: 0.96 }}
      >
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
      <span className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-night/75 px-2 py-0.5 font-ui text-[10px] text-paper/90 opacity-0 transition-opacity group-hover:opacity-100">
        {who === "koka" ? COPY.characters.koka : COPY.characters.loza}
      </span>
    </div>
  );
}

export default function Characters({ onTap }: { onTap?: (who: Who) => void }) {
  return (
    <>
      <Character who="koka" left={36.5} startAt={0} delay={0} onTap={onTap} />
      <Character who="loza" left={50} startAt={1} delay={0.9} onTap={onTap} />
    </>
  );
}
