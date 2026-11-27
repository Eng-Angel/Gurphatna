"use client";

import { FEATURE_DOCK_ORDER, HOTSPOTS, type Hotspot as HotspotData, type HotspotId } from "@/data/hotspots";
import { COPY } from "@/data/copy";
import type { SceneMode } from "@/lib/store";

type Props = {
  found: Set<string>;
  activeId: HotspotId | null;
  scene: SceneMode;
  onOpen: (h: HotspotData) => void;
  onToggleScene: () => void;
};

export default function Dock({ found, activeId, scene, onOpen, onToggleScene }: Props) {
  const items = FEATURE_DOCK_ORDER.map((id) => HOTSPOTS.find((h) => h.id === id)).filter(
    (h): h is HotspotData => Boolean(h),
  );

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-2 safe-bottom">
      <div className="pointer-events-auto mx-auto flex max-w-3xl items-stretch gap-1.5">
        <nav
          aria-label={COPY.dock.label}
          dir="rtl"
          className="no-scrollbar glass flex min-w-0 flex-1 items-stretch gap-0.5 overflow-x-auto rounded-[1.35rem] p-1.5 shadow-[0_-10px_40px_-12px_rgba(0,0,0,.8)]"
        >
          {items.map((h) => {
            const isFound = found.has(h.id);
            const isActive = activeId === h.id;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => onOpen(h)}
                aria-label={h.label}
                aria-current={isActive ? "true" : undefined}
                title={h.label}
                className={`group relative flex min-w-[56px] flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 transition active:scale-95 ${
                  isActive
                    ? "bg-gold/20 text-gold-light ring-1 ring-gold/40"
                    : "text-paper/80 hover:bg-paper/10 hover:text-paper"
                }`}
              >
                <span className="text-lg leading-none drop-shadow sm:text-xl" aria-hidden>
                  {h.icon}
                </span>
                <span className="font-ui text-[8px] leading-tight sm:text-[10px]">{h.short}</span>
                {isFound && (
                  <span className="absolute right-1 top-1 text-[9px] leading-none text-mint" aria-hidden>
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onToggleScene}
          aria-label={scene === "2d" ? COPY.scene.switchTo3D : COPY.scene.switchTo2D}
          title={scene === "2d" ? COPY.scene.switchTo3D : COPY.scene.switchTo2D}
          className={`glass flex w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-[1.35rem] px-1 py-1.5 shadow-[0_-10px_40px_-12px_rgba(0,0,0,.8)] transition active:scale-95 ${
            scene === "3d"
              ? "border-lavender/50 text-lavender ring-1 ring-lavender/40"
              : "text-paper/80 hover:bg-night/80 hover:text-paper"
          }`}
        >
          <span className="text-lg leading-none drop-shadow sm:text-xl" aria-hidden>
            {scene === "3d" ? "🖼️" : "🧊"}
          </span>
          <span className="font-ui text-[8px] leading-tight sm:text-[10px]">
            {scene === "3d" ? COPY.scene.twoD : COPY.scene.threeD}
          </span>
        </button>
      </div>
    </div>
  );
}
