"use client";

import { useCallback, useRef, useState } from "react";
import { DESKTOP_SIZE, TASKBAR_HEIGHT } from "./desk";

export type Rect = { x: number; y: number; w: number; h: number };

export type WindowInstance = {
  /** معرّف النسخة — ممكن يكون فيه أكتر من نافذة لنفس التطبيق. */
  id: string;
  appId: string;
  rect: Rect;
  z: number;
  minimized: boolean;
  maximized: boolean;
  /** المكان اللي النافذة بترجع له لما تتكبّر تصغير. */
  restore: Rect | null;
};

export const DESKTOP_AREA = {
  width: DESKTOP_SIZE.width,
  height: DESKTOP_SIZE.height - TASKBAR_HEIGHT,
} as const;

export type WindowManager = {
  windows: WindowInstance[];
  focusedId: string | null;
  openApp: (
    appId: string,
    initial: {
      initialWidth: number;
      initialHeight: number;
      minWidth?: number;
      minHeight?: number;
    },
  ) => void;
  close: (id: string) => void;
  minimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  focus: (id: string) => void;
  move: (id: string, x: number, y: number) => void;
  resize: (id: string, rect: Rect) => void;
  /** بترجع null لو مفيش نوافذ مفتوحة. */
  topmost: WindowInstance | null;
};

const clampToArea = (rect: Rect, minWidth: number, minHeight: number): Rect => {
  const w = Math.min(Math.max(rect.w, minWidth), DESKTOP_AREA.width);
  const h = Math.min(Math.max(rect.h, minHeight), DESKTOP_AREA.height);
  const x = Math.min(Math.max(rect.x, -w + 120), DESKTOP_AREA.width - 120);
  const y = Math.min(Math.max(rect.y, 0), DESKTOP_AREA.height - 48);
  return { x, y, w, h };
};

/**
 * مدير نوافذ بسيط ومستقل عن شكل الديسكتوب: كل حالة النوافذ هنا، والعرض
 * في `DesktopWindow`. أي تطبيق جديد بيشتغل من غير ما نلمس المنطق ده.
 */
export function useWindowManager(): WindowManager {
  const [windows, setWindows] = useState<WindowInstance[]>([]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const zRef = useRef(10);
  const idRef = useRef(0);
  const cascade = useRef(0);

  const bump = () => {
    zRef.current += 1;
    return zRef.current;
  };

  const focus = useCallback((id: string) => {
    setWindows((list) =>
      list.map((win) => (win.id === id ? { ...win, z: bump(), minimized: false } : win)),
    );
    setFocusedId(id);
  }, []);

  const openApp = useCallback<WindowManager["openApp"]>((appId, initial) => {
    const minWidth = initial.minWidth ?? 420;
    const minHeight = initial.minHeight ?? 300;
    setWindows((list) => {
      // التطبيقات نسخة واحدة: لو مفتوح بالفعل بنرجّعه ونركّز عليه.
      const existing = list.find((win) => win.appId === appId);
      if (existing) {
        setFocusedId(existing.id);
        return list.map((win) =>
          win.id === existing.id ? { ...win, minimized: false, z: bump() } : win,
        );
      }

      const step = cascade.current % 6;
      cascade.current += 1;
      const w = Math.min(initial.initialWidth, DESKTOP_AREA.width - 80);
      const h = Math.min(initial.initialHeight, DESKTOP_AREA.height - 40);
      const rect = clampToArea(
        {
          w,
          h,
          x: Math.max(48, (DESKTOP_AREA.width - w) / 2 + step * 22),
          y: Math.max(28, (DESKTOP_AREA.height - h) / 2 + step * 18),
        },
        minWidth,
        minHeight,
      );
      const id = `win-${(idRef.current += 1)}`;
      setFocusedId(id);
      return [...list, { id, appId, rect, z: bump(), minimized: false, maximized: false, restore: null }];
    });
  }, []);

  const close = useCallback((id: string) => {
    setWindows((list) => list.filter((win) => win.id !== id));
    setFocusedId((current) => (current === id ? null : current));
  }, []);

  const minimize = useCallback((id: string) => {
    setWindows((list) =>
      list.map((win) => (win.id === id ? { ...win, minimized: true } : win)),
    );
    setFocusedId((current) => (current === id ? null : current));
  }, []);

  const toggleMaximize = useCallback((id: string) => {
    setWindows((list) =>
      list.map((win) => {
        if (win.id !== id) return win;
        if (win.maximized && win.restore) {
          return { ...win, maximized: false, rect: win.restore, restore: null, z: bump() };
        }
        return {
          ...win,
          maximized: true,
          restore: win.rect,
          rect: { x: 0, y: 0, w: DESKTOP_AREA.width, h: DESKTOP_AREA.height },
          z: bump(),
        };
      }),
    );
    setFocusedId(id);
  }, []);

  const move = useCallback((id: string, x: number, y: number) => {
    setWindows((list) =>
      list.map((win) =>
        win.id === id && !win.maximized
          ? { ...win, rect: { ...win.rect, x, y } }
          : win,
      ),
    );
  }, []);

  const resize = useCallback((id: string, rect: Rect) => {
    setWindows((list) => list.map((win) => (win.id === id ? { ...win, rect } : win)));
  }, []);

  const visible = windows.filter((win) => !win.minimized);
  const topmost = visible.length
    ? visible.reduce((top, win) => (win.z > top.z ? win : top), visible[0]!)
    : null;

  return {
    windows,
    focusedId,
    openApp,
    close,
    minimize,
    toggleMaximize,
    focus,
    move,
    resize,
    topmost,
  };
}

export { clampToArea };
