"use client";

import { motion } from "framer-motion";
import { DESKTOP_APPS } from "@/lib/computer/apps";

/**
 * أيقونات سطح المكتب. دوسة بتحدّد الأيقونة، ودوسة تانية (أو دبل كليك)
 * بتفتحها — أسلوب بيشتغل بالماوس وباللمس بنفس الشكل.
 */
export default function DesktopIcons({
  selected,
  onSelect,
  onOpen,
  compact,
}: {
  selected: string | null;
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
  compact: boolean;
}) {
  return (
    <div
      className={`absolute z-10 grid ${compact ? "gap-3" : "gap-4"}`}
      style={
        compact
          ? { left: "50%", top: 14, transform: "translateX(-50%)", gridTemplateColumns: "repeat(5, minmax(0,1fr))", width: "94%" }
          : { right: 22, top: 20 }
      }
    >
      {DESKTOP_APPS.map((app) => {
        const isSelected = selected === app.id;
        return (
          <button
            key={app.id}
            type="button"
            data-app-icon={app.id}
            aria-label={app.name}
            aria-pressed={isSelected}
            onClick={() => {
              if (isSelected) onOpen(app.id);
              else onSelect(app.id);
            }}
            onDoubleClick={() => onOpen(app.id)}
            className={`group flex min-w-0 flex-col items-center gap-1 rounded-xl p-1.5 transition ${
              isSelected ? "bg-paper/15 ring-1 ring-gold-light/50" : "hover:bg-paper/[0.07]"
            }`}
          >
            <motion.span
              whileTap={{ scale: 0.92 }}
              className={`grid place-items-center bg-gradient-to-br ${app.tint} shadow-[0_6px_16px_rgba(0,0,0,.35)] ring-1 ring-paper/20 ${
                compact ? "h-12 w-12 rounded-xl text-[22px]" : "h-14 w-14 rounded-[14px] text-[26px]"
              }`}
              aria-hidden
            >
              {app.icon}
            </motion.span>
            <span
              className={`w-full text-center font-ui leading-tight text-paper drop-shadow-[0_1px_2px_rgba(0,0,0,.8)] ${
                compact ? "truncate text-[9px]" : "max-w-[86px] text-[10px]"
              }`}
            >
              {app.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
