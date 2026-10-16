"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { COPY } from "@/data/copy";

const DURATION_MS = 6000;

export default function IntroScene({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const t = setTimeout(onDone, reduced ? 2500 : DURATION_MS);
    return () => clearTimeout(t);
  }, [onDone, reduced]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-end bg-night/75 px-6 pb-[14dvh] backdrop-blur-[2px]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
    >
      <button
        type="button"
        onClick={onDone}
        className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))] rounded-full bg-paper/15 px-4 py-2 font-ui text-sm text-paper"
      >
        {COPY.intro.skip}
      </button>

      <motion.p
        dir="rtl"
        className="mb-5 max-w-xs rounded-3xl bg-paper px-6 py-4 text-center font-poem text-2xl leading-relaxed text-night shadow-xl"
        initial={{ opacity: 0, y: 12, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: reduced ? 0 : 1.4, type: "spring", stiffness: 120, damping: 16 }}
      >
        {COPY.intro.bubble}
      </motion.p>

      <motion.img
        src="/stickers/koka-happy.webp"
        alt=""
        draggable={false}
        className="w-40 select-none sm:w-48"
        initial={{ opacity: 0, y: 60 }}
        animate={reduced ? { opacity: 1, y: 0 } : { opacity: 1, y: 0, rotate: [0, -3, 3, -3, 0] }}
        transition={{ opacity: { duration: 0.8 }, y: { duration: 0.9, ease: "easeOut" }, rotate: { delay: 1.6, duration: 2.4, ease: "easeInOut" } }}
      />
    </motion.div>
  );
}
