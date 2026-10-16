"use client";

import { motion } from "framer-motion";
import type { Hotspot as HotspotData } from "@/data/hotspots";

type Props = {
  h: HotspotData;
  index: number;
  found: boolean;
  hint: boolean;
  debug: boolean;
  reduced: boolean;
  onOpen: (h: HotspotData) => void;
};

export default function Hotspot({ h, index, found, hint, debug, reduced, onOpen }: Props) {
  const pulsing = !reduced && (!found || hint);

  return (
    <button
      type="button"
      aria-label={h.label}
      onClick={() => onOpen(h)}
      className="group absolute cursor-pointer rounded-2xl before:absolute before:-inset-2 before:content-['']"
      style={{ left: `${h.x}%`, top: `${h.y}%`, width: `${h.w}%`, height: `${h.h}%` }}
    >
      {pulsing && (
        <motion.span
          aria-hidden
          className={`pointer-events-none absolute inset-0 rounded-2xl border-2 ${hint ? "border-gold bg-gold/15" : "border-gold/70"}`}
          animate={{ scale: hint ? [1, 1.14, 1] : [1, 1.1], opacity: hint ? [0.9, 0.35, 0.9] : [0.5, 0] }}
          transition={
            hint
              ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
              : { duration: 1.4, repeat: Infinity, repeatDelay: 3.6, delay: index * 0.45, ease: "easeOut" }
          }
        />
      )}

      <span
        dir="rtl"
        className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-night/90 px-3 py-1 font-ui text-sm text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {h.label}
      </span>

      {debug && (
        <span className="pointer-events-none absolute inset-0 border border-dashed border-lime-300 bg-lime-300/20">
          <span className="absolute left-0 top-0 bg-black/70 px-1 text-[10px] leading-4 text-lime-200" dir="ltr">
            {h.id}
          </span>
        </span>
      )}
    </button>
  );
}
