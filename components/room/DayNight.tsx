"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useStore, type RoomMode } from "@/lib/store";

/** الغرفة نهار/ليل — الوضع محفوظ مع باقي إعدادات الغرفة. */
export function useRoomMode(): { mode: RoomMode; toggle: () => void } {
  const mode = useStore((s) => s.mode);
  const toggle = useStore((s) => s.toggleMode);
  return { mode, toggle };
}

export default function DayNight({ mode }: { mode: RoomMode }) {
  const reduced = useReducedMotion();
  const night = mode === "night";

  return (
    <>
      <img
        src="/room/day.webp"
        alt=""
        draggable={false}
        decoding="async"
        loading="lazy"
        className="absolute inset-0 h-full w-full select-none object-cover transition-opacity duration-[1400ms] ease-soft"
        style={{ opacity: night ? 0 : 1 }}
      />
      <img
        src="/room/night.webp"
        alt=""
        draggable={false}
        decoding="async"
        fetchPriority="high"
        className="absolute inset-0 h-full w-full select-none object-cover transition-opacity duration-[1400ms] ease-soft"
        style={{ opacity: night ? 1 : 0 }}
      />

      {/* وهج الأباجورة بالليل */}
      {night && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute rounded-full mix-blend-screen"
          style={{
            left: "30%",
            top: "30%",
            width: "20%",
            aspectRatio: "1",
            background: "radial-gradient(circle, rgba(255,196,110,0.5) 0%, rgba(255,196,110,0) 66%)",
          }}
          animate={reduced ? undefined : { opacity: [0.5, 0.85, 0.5], scale: [0.96, 1.04, 0.96] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* شمس النهار */}
      {!night && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{
            background:
              "radial-gradient(60% 55% at 72% 18%, rgba(255,228,160,0.55) 0%, rgba(255,228,160,0) 60%)",
          }}
        />
      )}
    </>
  );
}
