"use client";

import { useEffect, useId, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COPY } from "@/data/copy";

export type OverlayVariant = "paper" | "night";

type Props = {
  open: boolean;
  title: string;
  eyebrow?: string;
  variant?: OverlayVariant;
  onClose: () => void;
  children?: React.ReactNode;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export default function Overlay({ open, title, eyebrow, variant = "paper", onClose, children }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const paper = variant === "paper";

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes || nodes.length === 0) return;
      const list = Array.from(nodes).filter((n) => n.offsetParent !== null || n === closeRef.current);
      if (list.length === 0) return;
      const first = list[0]!;
      const last = list[list.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previous?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="overlay"
          className="fixed inset-0 z-40 grid place-items-center bg-[#0a0714]/80 px-3 py-4 backdrop-blur-md sm:px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className={`relative flex max-h-[92dvh] w-[min(94vw,46rem)] flex-col overflow-hidden rounded-[1.75rem] shadow-2xl sm:rounded-[2rem] ${
              paper
                ? "paper-texture text-ink ring-1 ring-earth/15"
                : "border border-paper/10 bg-[#171226]/95 text-paper ring-1 ring-gold/15"
            }`}
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.16 } }}
            transition={{ type: "spring", stiffness: 150, damping: 20 }}
          >
            <div
              className={`flex items-start justify-between gap-4 border-b px-5 py-3.5 sm:px-7 ${
                paper ? "border-earth/10" : "border-paper/10"
              }`}
            >
              <div className="min-w-0">
                {eyebrow && (
                  <p className={`font-ui text-[11px] tracking-wide ${paper ? "text-earth/60" : "text-gold-light/70"}`}>
                    {eyebrow}
                  </p>
                )}
                <h2
                  id={titleId}
                  className={`truncate font-title text-2xl leading-tight sm:text-3xl ${
                    paper ? "text-earth" : "text-gold-light"
                  }`}
                >
                  {title}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={COPY.overlay.close}
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg transition active:scale-90 ${
                  paper
                    ? "bg-earth/10 text-earth hover:bg-earth/20"
                    : "bg-paper/10 text-paper hover:bg-paper/20"
                }`}
              >
                ✕
              </button>
            </div>

            <div className="scroll-soft min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
              {children ?? <p className="text-center font-poem text-xl">{COPY.overlay.soon}</p>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
