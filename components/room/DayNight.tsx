"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export type RoomMode = "day" | "night";

function modeFromClock(): RoomMode {
  const h = new Date().getHours();
  return h >= 6 && h < 18 ? "day" : "night";
}

/** النهار/الليل حسب ساعة الجهاز. للتجربة: ?mode=night أو ?mode=day */
export function useRoomMode(): RoomMode | null {
  const [mode, setMode] = useState<RoomMode | null>(null);
  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get("mode");
    if (forced === "day" || forced === "night") {
      setMode(forced);
      return;
    }
    setMode(modeFromClock());
    const t = setInterval(() => setMode(modeFromClock()), 60_000);
    return () => clearInterval(t);
  }, []);
  return mode;
}

export default function DayNight({ mode }: { mode: RoomMode | null }) {
  const reduced = useReducedMotion();
  const night = mode === "night";

  return (
    <>
      <img
        src="/room/day.webp"
        alt=""
        draggable={false}
        decoding="async"
        className="absolute inset-0 h-full w-full select-none transition-opacity duration-[1400ms]"
        style={{ opacity: mode === "day" ? 1 : 0 }}
      />
      <img
        src="/room/night.webp"
        alt=""
        draggable={false}
        decoding="async"
        className="absolute inset-0 h-full w-full select-none transition-opacity duration-[1400ms]"
        style={{ opacity: night ? 1 : 0 }}
      />

      {/* وهج الأباجورة بالليل */}
      {night && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute rounded-full mix-blend-screen"
          style={{
            left: "27%", top: "22%", width: "16%", aspectRatio: "1",
            background: "radial-gradient(circle, rgba(255,190,90,0.55) 0%, rgba(255,190,90,0) 65%)",
          }}
          animate={reduced ? undefined : { opacity: [0.55, 0.9, 0.55] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </>
  );
}
