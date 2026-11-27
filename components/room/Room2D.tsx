"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { HOTSPOTS, ROOM_ASPECT, type Hotspot as HotspotData, type HotspotId } from "@/data/hotspots";
import { COPY } from "@/data/copy";
import type { RoomMode } from "@/lib/store";
import DayNight from "./DayNight";
import Hotspot from "./Hotspot";
import Characters from "./Characters";

type Props = {
  mode: RoomMode;
  found: Set<string>;
  hintId: HotspotId | null;
  debug: boolean;
  onOpen: (h: HotspotData) => void;
  onCharacter: (who: "koka" | "loza") => void;
};

export default function Room2D({ mode, found, hintId, debug, onOpen, onCharacter }: Props) {
  const reduced = useReducedMotion() ?? false;
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const [showPanHint, setShowPanHint] = useState(true);
  const [placed, setPlaced] = useState(false);
  const x = useMotionValue(0);

  useEffect(() => {
    const update = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setShowPanHint(false), 7000);
    return () => window.clearTimeout(t);
  }, []);

  const stageW = Math.max(viewport.w, viewport.h * ROOM_ASPECT);
  const stageH = stageW / ROOM_ASPECT;
  const maxPan = Math.max(0, (stageW - viewport.w) / 2);
  const canPan = maxPan > 16 && !reduced;

  // على الموبايل بنبدأ المشهد مزحزح شوية ناحية كوكا
  // عشان الشخصيات تبان كاملة بدل ما تتحشر على حرف الشاشة.
  useEffect(() => {
    if (placed || viewport.w === 0) return;
    x.set(canPan ? Math.round(maxPan * 0.1) : 0);
    setPlaced(true);
  }, [placed, viewport.w, canPan, maxPan, x]);

  // كوكا ولوزة ليهم مكوّن خاص بيهم؛ مش محتاجين hotspot فوقهم.
  const hotspots = HOTSPOTS.filter((h) => h.id !== "koka" && h.id !== "loza");

  return (
    <div className="absolute inset-0 overflow-hidden bg-night">
      {viewport.w > 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            drag={canPan ? "x" : false}
            dragConstraints={{ left: -maxPan, right: maxPan }}
            dragElastic={0.05}
            dragMomentum={false}
            onDragStart={() => setShowPanHint(false)}
            className={`relative shrink-0 touch-none select-none ${canPan ? "cursor-grab active:cursor-grabbing" : ""}`}
            style={{ width: stageW, height: stageH, x }}
          >
            <DayNight mode={mode} />

            {hotspots.map((h, i) => (
              <Hotspot
                key={h.id}
                h={h}
                index={i}
                found={found.has(h.id)}
                hint={hintId === h.id}
                debug={debug}
                reduced={reduced}
                onOpen={onOpen}
              />
            ))}

            <Characters onTap={onCharacter} />

            <div className="pointer-events-none absolute inset-0 vignette" />
            <div className="pointer-events-none absolute inset-0 grain" />
          </motion.div>
        </div>
      )}

      <AnimatePresence>
        {canPan && showPanHint && (
          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-24 z-30 flex justify-center px-4"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ delay: 1.2, duration: 0.5 }}
          >
            <span className="glass flex items-center gap-2 rounded-full px-4 py-2 font-ui text-xs text-paper/90 shadow-lg">
              <span aria-hidden>←</span>
              {COPY.room.dragHint}
              <span aria-hidden>→</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
