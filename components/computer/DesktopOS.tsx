"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { getApp } from "@/lib/computer/apps";
import { useWindowManager } from "@/lib/computer/windows";
import { playSfx } from "@/lib/sound";
import DesktopIcons from "./DesktopIcons";
import DesktopWindow from "./DesktopWindow";
import Taskbar from "./Taskbar";
import Wallpaper from "./Wallpaper";

/**
 * نظام التشغيل نفسه — الواجهة اللي بتتعرض على شاشة المونيتور.
 *
 * كل حاجة هنا مبنية على سجل التطبيقات + مدير النوافذ، فإضافة تطبيق
 * خامس أو عاشر مش محتاجة أي تعديل في الملف ده.
 */
export default function DesktopOS({
  compact,
  onExit,
}: {
  compact: boolean;
  onExit: () => void;
}) {
  const wm = useWindowManager();
  const [selected, setSelected] = useState<string | null>(null);

  const open = useCallback(
    (appId: string) => {
      const app = getApp(appId);
      if (!app) return;
      playSfx("click-soft");
      wm.openApp(app.id, app);
    },
    [wm],
  );

  // Esc: أول حاجة بيقفل النافذة اللي في المقدمة، ولو مفيش نوافذ
  // بيخرج من الكمبيوتر ويرجّع اللعب العادي.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const top = wm.topmost;
      if (top) {
        event.preventDefault();
        playSfx("click-soft");
        wm.close(top.id);
      } else {
        event.preventDefault();
        onExit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit, wm]);

  // قراءة الحالة من الاختبارات الآلية (dev فقط) — مش بتأثر على حاجة.
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const scope = window as unknown as Record<string, unknown>;
    scope.__ghurfatnaDesktop = {
      snapshot: () => ({
        focused: wm.focusedId,
        windows: wm.windows.map((win) => ({
          id: win.id,
          appId: win.appId,
          x: Math.round(win.rect.x),
          y: Math.round(win.rect.y),
          w: Math.round(win.rect.w),
          h: Math.round(win.rect.h),
          minimized: win.minimized,
          maximized: win.maximized,
        })),
      }),
    };
    return () => {
      delete scope.__ghurfatnaDesktop;
    };
  }, [wm.focusedId, wm.windows]);

  return (
    <div
      data-desktop-root=""
      dir="rtl"
      className="relative h-full w-full select-none overflow-hidden bg-[#1b1332] text-paper"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) setSelected(null);
      }}
    >
      <Wallpaper />

      <DesktopIcons
        compact={compact}
        selected={selected}
        onSelect={setSelected}
        onOpen={open}
      />

      {wm.windows.length === 0 && !compact && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="rounded-2xl bg-black/20 px-5 py-3 text-center backdrop-blur-[2px]">
            <p className="font-ui text-[11px] text-paper/60">دوسة على أي أيقونة تفتحها</p>
            <p className="mt-0.5 font-ui text-[9px] text-paper/35">
              كل التطبيقات في الشريط تحت كمان
            </p>
          </div>
        </div>
      )}

      <div
        className="absolute inset-x-0 top-0"
        style={{ bottom: 58 }}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) setSelected(null);
        }}
      >
        <AnimatePresence initial={false}>
          {wm.windows
            .filter((win) => !win.minimized)
            .map((win) => {
              const app = getApp(win.appId);
              if (!app) return null;
              return (
                <DesktopWindow
                  key={win.id}
                  win={win}
                  app={app}
                  focused={wm.focusedId === win.id}
                  compact={compact}
                  wm={wm}
                />
              );
            })}
        </AnimatePresence>
      </div>

      <Taskbar wm={wm} onExit={onExit} compact={compact} />
    </div>
  );
}
