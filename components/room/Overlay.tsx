"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COPY } from "@/data/copy";

type Props = { open: boolean; title: string; onClose: () => void; children?: React.ReactNode };

export default function Overlay({ open, title, onClose, children }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="overlay"
          className="fixed inset-0 z-40 grid place-items-center bg-night/80 px-5 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.18 } }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl bg-paper px-8 pb-10 pt-12 text-center text-night shadow-2xl"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.18 } }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={COPY.overlay.close}
              className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-night/10 text-xl text-night transition active:scale-90"
            >
              ✕
            </button>
            <h2 className="font-title text-4xl text-earth">{title}</h2>
            <div className="mt-5 font-poem text-xl leading-loose">{children ?? COPY.overlay.soon}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
