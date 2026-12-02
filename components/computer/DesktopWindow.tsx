"use client";

import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { motion } from "framer-motion";
import type { DesktopApp } from "@/lib/computer/appTypes";
import { DESKTOP_AREA, type WindowInstance, type WindowManager } from "@/lib/computer/windows";
import { DESKTOP_SIZE } from "@/lib/computer/desk";
import { playSfx } from "@/lib/sound";

/** بيقرا معامل التحويل الحالي من بكسل الشاشة لبكسل التصميم. */
function designScale(element: HTMLElement | null) {
  const root = element?.closest<HTMLElement>("[data-desktop-root]");
  if (!root) return 1;
  const rect = root.getBoundingClientRect();
  const scale = rect.width / DESKTOP_SIZE.width;
  return Number.isFinite(scale) && scale > 0.05 ? scale : 1;
}

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  /** أبعاد النافذة وقت بداية السحب (عشان الحساب ما يتراكمش). */
  originW: number;
  originH: number;
};

/** اتجاهات تغيير الحجم: حواف (n/e/s/w) وأركان (مجموعة حرفين). */
type ResizeDir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

type ResizeState = DragState & { dir: ResizeDir };

/**
 * مقابض تغيير الحجم على الحواف والأركان الأربعة. الركن الشمال-غربي/الجنوبي
 * الغربي هو اللي شايل الـaria-label الأساسي (الاختبارات بتدور عليه).
 */
const RESIZE_HANDLES: { dir: ResizeDir; className: string; hint: string }[] = [
  { dir: "sw", className: "bottom-0 left-0 h-3.5 w-3.5 cursor-nesw-resize", hint: "من الركن السفلي الأيسر" },
  { dir: "se", className: "bottom-0 right-0 h-3.5 w-3.5 cursor-nwse-resize", hint: "من الركن السفلي الأيمن" },
  { dir: "nw", className: "top-0 left-0 h-3.5 w-3.5 cursor-nwse-resize", hint: "من الركن العلوي الأيسر" },
  { dir: "ne", className: "top-0 right-0 h-3.5 w-3.5 cursor-nesw-resize", hint: "من الركن العلوي الأيمن" },
  { dir: "n", className: "top-0 left-3.5 right-3.5 h-1.5 cursor-ns-resize", hint: "من الحافة العلوية" },
  { dir: "s", className: "bottom-0 left-3.5 right-3.5 h-1.5 cursor-ns-resize", hint: "من الحافة السفلية" },
  { dir: "w", className: "left-0 top-3.5 bottom-3.5 w-1.5 cursor-ew-resize", hint: "من الحافة اليسرى" },
  { dir: "e", className: "right-0 top-3.5 bottom-3.5 w-1.5 cursor-ew-resize", hint: "من الحافة اليمنى" },
];

export default function DesktopWindow({
  win,
  app,
  focused,
  compact,
  wm,
}: {
  win: WindowInstance;
  app: DesktopApp;
  focused: boolean;
  compact: boolean;
  wm: WindowManager;
}) {
  const drag = useRef<DragState | null>(null);
  const resize = useRef<ResizeState | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const fullScreen = win.maximized || compact;

  const onDragStart = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (fullScreen) return;
      // أزرار شريط العنوان لازم تستقبل الضغطة من غير ما السحب ياخدها
      // (pointer capture على الهيدر بيمنع الـclick من الوصول للزرار).
      if ((event.target as HTMLElement | null)?.closest("button")) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: win.rect.x,
        originY: win.rect.y,
        originW: win.rect.w,
        originH: win.rect.h,
      };
      wm.focus(win.id);
    },
    [fullScreen, win.id, win.rect.x, win.rect.y, wm],
  );

  const onDragMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const state = drag.current;
      if (!state || state.pointerId !== event.pointerId) return;
      const scale = designScale(frameRef.current);
      const dx = (event.clientX - state.startX) / scale;
      const dy = (event.clientY - state.startY) / scale;
      const x = Math.min(
        Math.max(state.originX + dx, -win.rect.w + 180),
        DESKTOP_AREA.width - 180,
      );
      const y = Math.min(Math.max(state.originY + dy, 0), DESKTOP_AREA.height - 48);
      wm.move(win.id, Math.round(x), Math.round(y));
    },
    [win.id, win.rect.w, wm],
  );

  const onDragEnd = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  }, []);

  const beginResize = useCallback(
    (dir: ResizeDir) => (event: ReactPointerEvent<HTMLDivElement>) => {
      if (fullScreen || !app.resizable) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      resize.current = {
        dir,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: win.rect.x,
        originY: win.rect.y,
        originW: win.rect.w,
        originH: win.rect.h,
      };
      wm.focus(win.id);
    },
    [app.resizable, fullScreen, win.id, wm],
  );

  const onResizeMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const state = resize.current;
      if (!state || state.pointerId !== event.pointerId) return;
      const scale = designScale(frameRef.current);
      const dx = (event.clientX - state.startX) / scale;
      const dy = (event.clientY - state.startY) / scale;

      // الحد الأدنى مقيّد بمساحة الديسكتوب نفسها (نافذة أوسع من الشاشة ملهاش معنى).
      const minWidth = Math.min(app.minWidth, DESKTOP_AREA.width);
      const minHeight = Math.min(app.minHeight, DESKTOP_AREA.height);

      let width = state.originW;
      let height = state.originH;
      let x = state.originX;
      let y = state.originY;

      // كل حافة بتتحرك لوحدها، والحافة اليسرى/العلوية بتحرّك موضع النافذة معاها.
      if (state.dir.includes("e")) {
        width = Math.max(
          minWidth,
          Math.min(state.originW + dx, DESKTOP_AREA.width - state.originX),
        );
      }
      if (state.dir.includes("w")) {
        const right = state.originX + state.originW;
        width = Math.max(minWidth, Math.min(state.originW - dx, right));
        x = right - width;
      }
      if (state.dir.includes("s")) {
        height = Math.max(
          minHeight,
          Math.min(state.originH + dy, DESKTOP_AREA.height - state.originY),
        );
      }
      if (state.dir.includes("n")) {
        const bottom = state.originY + state.originH;
        height = Math.max(minHeight, Math.min(state.originH - dy, bottom));
        y = bottom - height;
      }

      wm.resize(win.id, {
        x: Math.round(x),
        y: Math.round(y),
        w: Math.round(width),
        h: Math.round(height),
      });
    },
    [app.minHeight, app.minWidth, win.id, wm],
  );

  const onResizeEnd = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (resize.current?.pointerId === event.pointerId) resize.current = null;
  }, []);

  const style = fullScreen
    ? { left: 0, top: 0, width: "100%", height: "100%", zIndex: win.z }
    : {
        left: win.rect.x,
        top: win.rect.y,
        width: win.rect.w,
        height: win.rect.h,
        zIndex: win.z,
      };

  const AppContent = app.component;

  return (
    <motion.div
      ref={frameRef}
      data-window-id={win.id}
      data-app-id={app.id}
      role="dialog"
      aria-label={app.name}
      initial={{ opacity: 0, scale: 0.97, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: 6, transition: { duration: 0.14 } }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      onPointerDown={() => {
        // بنركّز بس لو النافذة مش في المقدمة بالفعل — تغيير الـz جوه
        // نفس الضغطة بيبلع أول كليك على المحتوى.
        if (!focused) wm.focus(win.id);
      }}
      style={style}
      className={`absolute flex flex-col overflow-hidden rounded-[14px] bg-[#f4eee2] shadow-[0_26px_70px_-18px_rgba(0,0,0,.75)] ${
        focused ? "ring-2 ring-gold-light/70" : "ring-1 ring-black/30"
      }`}
    >
      <div
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
        onDoubleClick={(event) => {
          if ((event.target as HTMLElement | null)?.closest("button")) return;
          wm.toggleMaximize(win.id);
        }}
        className={`flex h-9 shrink-0 items-center gap-2 border-b border-black/10 bg-gradient-to-b from-[#2a1e3d] to-[#221935] px-2.5 text-paper ${
          fullScreen ? "" : "cursor-move"
        }`}
        style={{ touchAction: "none" }}
      >
        <div className="flex shrink-0 items-center gap-1.5" dir="ltr">
          <button
            type="button"
            aria-label={`إغلاق ${app.name}`}
            onClick={() => {
              playSfx("click-soft");
              wm.close(win.id);
            }}
            className="grid h-[13px] w-[13px] place-items-center rounded-full bg-[#ff6b6b] text-[8px] text-black/0 transition hover:text-black/60"
          >
            ✕
          </button>
          <button
            type="button"
            aria-label={`تصغير ${app.name}`}
            onClick={() => {
              playSfx("click-soft");
              wm.minimize(win.id);
            }}
            className="grid h-[13px] w-[13px] place-items-center rounded-full bg-[#ffd479] text-[8px] text-black/0 transition hover:text-black/60"
          >
            −
          </button>
          <button
            type="button"
            aria-label={`تكبير ${app.name}`}
            onClick={() => {
              playSfx("click-soft");
              wm.toggleMaximize(win.id);
            }}
            className="grid h-[13px] w-[13px] place-items-center rounded-full bg-[#7bd88f] text-[8px] text-black/0 transition hover:text-black/60"
          >
            ⤢
          </button>
        </div>

        <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5">
          <span className="text-[12px]" aria-hidden>
            {app.icon}
          </span>
          <span className="truncate font-ui text-[11px] text-paper/85">{app.name}</span>
          <span className="hidden truncate font-ui text-[9px] text-paper/35 sm:inline">
            {app.description}
          </span>
        </span>

        {compact && (
          <button
            type="button"
            aria-label={`رجوع من ${app.name}`}
            onClick={() => wm.close(win.id)}
            className="shrink-0 rounded-md bg-paper/10 px-2 py-0.5 font-ui text-[10px] text-paper/70"
          >
            رجوع
          </button>
        )}
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AppContent
          compact={compact}
          windowId={win.id}
          maximized={fullScreen}
          onRequestMaximize={() => wm.toggleMaximize(win.id)}
          onClose={() => wm.close(win.id)}
        />
      </div>

      {!fullScreen &&
        app.resizable &&
        RESIZE_HANDLES.map((handle) => (
          <div
            key={handle.dir}
            data-resize-dir={handle.dir}
            onPointerDown={beginResize(handle.dir)}
            onPointerMove={onResizeMove}
            onPointerUp={onResizeEnd}
            onPointerCancel={onResizeEnd}
            aria-label={`تغيير حجم ${app.name} — ${handle.hint}`}
            className={`absolute z-10 ${handle.className}`}
            style={{ touchAction: "none" }}
          >
            {handle.dir === "sw" && (
              <span className="pointer-events-none absolute bottom-1 left-1 h-2.5 w-2.5 border-b-2 border-l-2 border-black/30" />
            )}
          </div>
        ))}
    </motion.div>
  );
}
