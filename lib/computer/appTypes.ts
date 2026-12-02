"use client";

import type { ComponentType } from "react";

/**
 * العقد اللي أي تطبيق على الديسكتوب لازم يحققه.
 * المحتوى (نصوص/صور/فيديو) بيعيش بره الديسكتوب — التطبيق نفسه هو
 * الغلاف بس، فسهل نضيف تطبيقات جديدة من غير ما نلمس مدير النوافذ.
 */
export type AppProps = {
  compact: boolean;
  windowId: string;
  maximized: boolean;
  onRequestMaximize: () => void;
  onClose: () => void;
};

export type DesktopApp = {
  id: string;
  /** الاسم اللي بيظهر تحت الأيقونة وفي شريط المهام. */
  name: string;
  /** إيموجي الأيقونة — نفس ستايل باقي الغرفة. */
  icon: string;
  /** لون الأيقونة (تايل) — بيستخدم palette الغرفة. */
  tint: string;
  /** وصف قصير يظهر في tooltip / quick look. */
  description: string;
  component: ComponentType<AppProps>;
  initialWidth: number;
  initialHeight: number;
  minWidth: number;
  minHeight: number;
  resizable: boolean;
};
