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
  const showDot = h.kind === "feature" && !found;

  return (
    <button
      type="button"
      aria-label={h.label}
      title={h.label}
      onClick={() => onOpen(h)}
      className="group absolute z-20 cursor-pointer rounded-xl outline-none"
      style={{ left: `${h.x}%`, top: `${h.y}%`, width: `${h.w}%`, height: `${h.h}%` }}
    >
      {/* إطار يظهر عند المرور أو التركيز */}
      <span className="pointer-events-none absolute inset-0 rounded-xl border border-transparent bg-transparent transition duration-200 group-hover:border-gold/70 group-hover:bg-gold/10 group-focus-visible:border-gold group-focus-visible:bg-gold/10" />

      {/* نقطة صغيرة تدل إن الحاجة دي تفتح — من غير ما تشوّه الرسمة */}
      {showDot && !hint && (
        <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <span
            className="block h-2 w-2 rounded-full bg-gold-light shadow-[0_0_12px_4px_rgba(232,192,122,.45)] animate-twinkle"
            style={{ animationDelay: `${(index % 5) * 0.35}s` }}
          />
        </span>
      )}

      {/* تلميح الخمول */}
      {hint && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl border-2 border-gold bg-gold/15"
          animate={{ scale: [1, 1.05, 1], opacity: [0.9, 0.45, 0.9] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* اسم العنصر */}
      <span className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-night/90 px-3 py-1 font-ui text-xs text-paper opacity-0 shadow-lg ring-1 ring-paper/10 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
        {h.icon} {h.label}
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
