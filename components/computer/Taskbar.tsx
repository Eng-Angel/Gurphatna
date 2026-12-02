"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { DESKTOP_APPS } from "@/lib/computer/apps";
import type { WindowManager } from "@/lib/computer/windows";

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function withArabicDigits(time: string) {
  return time.replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)] ?? digit);
}

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

/**
 * شريط المهام: كل التطبيقات (لانشر)، النوافذ المفتوحة، الساعة،
 * وزر الخروج من الكمبيوتر. نفس العنصر بيعمل كـdock على الموبايل.
 */
export default function Taskbar({
  wm,
  onExit,
  compact,
}: {
  wm: WindowManager;
  onExit: () => void;
  compact: boolean;
}) {
  const now = useClock();
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const date = now.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div
      className="absolute inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-paper/10 bg-[#160f26]/92 px-3 backdrop-blur-md"
      style={{ height: 58 }}
    >
      <button
        type="button"
        onClick={onExit}
        aria-label="خروج من الكمبيوتر"
        className="group flex shrink-0 items-center gap-2 rounded-xl px-2.5 py-1.5 text-paper/80 transition hover:bg-rose/20 hover:text-paper active:scale-95"
      >
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-gold-light/30 to-earth/30 text-sm ring-1 ring-paper/20" aria-hidden>
          ⏻
        </span>
        {!compact && (
          <span className="font-ui text-[10px] leading-tight text-right">
            <span className="block text-paper/85">خروج</span>
            <span className="block text-paper/40">Esc</span>
          </span>
        )}
      </button>

      <span className="h-6 w-px shrink-0 bg-paper/10" aria-hidden />

      <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
        {DESKTOP_APPS.map((app) => {
          const instance = wm.windows.find((win) => win.appId === app.id);
          const active = instance && !instance.minimized && wm.focusedId === instance.id;
          return (
            <motion.button
              key={app.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                if (!instance) wm.openApp(app.id, app);
                else if (instance.minimized) wm.focus(instance.id);
                else if (wm.focusedId === instance.id) wm.minimize(instance.id);
                else wm.focus(instance.id);
              }}
              aria-label={`${app.name}${instance ? " (مفتوح)" : ""}`}
              title={app.name}
              className={`relative flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 font-ui text-[10px] transition ${
                active
                  ? "bg-gold-light/15 text-gold-light ring-1 ring-gold-light/35"
                  : "text-paper/65 hover:bg-paper/10 hover:text-paper"
              }`}
            >
              <span className="text-[15px]" aria-hidden>
                {app.icon}
              </span>
              {!compact && <span className="max-w-[74px] truncate">{app.name}</span>}
              {instance && (
                <span
                  className={`absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${
                    instance.minimized ? "bg-paper/35" : "bg-mint"
                  }`}
                  aria-hidden
                />
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div className="text-left font-ui leading-tight" dir="rtl">
          <p className="text-[11px] text-paper/85">{withArabicDigits(time)}</p>
          {!compact && <p className="text-[9px] text-paper/40">{date}</p>}
        </div>
      </div>
    </div>
  );
}
