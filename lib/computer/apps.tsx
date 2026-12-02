"use client";

import type { DesktopApp } from "./appTypes";
import PhotosApp from "@/components/computer/apps/PhotosApp";
import VideosApp from "@/components/computer/apps/VideosApp";
import BookApp from "@/components/computer/apps/BookApp";
import KokaMessageApp from "@/components/computer/apps/KokaMessageApp";
import TerminalApp from "@/components/computer/apps/TerminalApp";

/**
 * سجل التطبيقات — المصدر الوحيد لحقيقة أي أيقونة/نافذة على الديسكتوب.
 *
 * عشان تضيف تطبيق جديد: اعمل المكوّن (بيستقبل `AppProps`) وسجّله هنا،
 * وخلاص. الأيقونة، شريط المهام، فتح/قفل النوافذ، الترتيب والتركيز كلهم
 * بيقروا من السجل ده.
 */
export const DESKTOP_APPS: DesktopApp[] = [
  {
    id: "photos",
    name: "الصور",
    icon: "🖼️",
    tint: "from-rose-soft/35 to-rose/25",
    description: "ذكرياتنا في صور",
    component: PhotosApp,
    initialWidth: 780,
    initialHeight: 540,
    minWidth: 460,
    minHeight: 360,
    resizable: true,
  },
  {
    id: "videos",
    name: "الفيديوهات",
    icon: "🎬",
    tint: "from-lavender/35 to-dusk/40",
    description: "أفلامنا القصيرة",
    component: VideosApp,
    initialWidth: 820,
    initialHeight: 560,
    minWidth: 470,
    minHeight: 380,
    resizable: true,
  },
  {
    id: "book",
    name: "الكتاب",
    icon: "📖",
    tint: "from-gold-light/35 to-gold/25",
    description: "كتابنا الورقي",
    component: BookApp,
    initialWidth: 700,
    initialHeight: 600,
    minWidth: 420,
    minHeight: 400,
    resizable: true,
  },
  {
    id: "koka",
    name: "رسالة كوكا",
    icon: "💌",
    tint: "from-rose/35 to-earth/35",
    description: "ظرف مقفول من كوكا",
    component: KokaMessageApp,
    initialWidth: 640,
    initialHeight: 560,
    minWidth: 400,
    minHeight: 380,
    resizable: true,
  },
  {
    id: "terminal",
    name: "حوزومبول",
    icon: "🤖",
    tint: "from-mint/30 to-night-soft/60",
    description: "تيرمنال فيه أسرار",
    component: TerminalApp,
    initialWidth: 660,
    initialHeight: 470,
    minWidth: 420,
    minHeight: 320,
    resizable: true,
  },
];

export const APP_BY_ID = new Map(DESKTOP_APPS.map((app) => [app.id, app]));

export function getApp(id: string): DesktopApp | undefined {
  return APP_BY_ID.get(id);
}
