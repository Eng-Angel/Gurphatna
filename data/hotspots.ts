import type { SfxName } from "@/lib/sound";

export type HotspotId =
  | "book" | "computer" | "polaroids" | "cinema" | "window"
  | "mailbox" | "record" | "shelf" | "door"
  | "mug" | "plant" | "frame" | "koka" | "loza";

export type Hotspot = {
  id: HotspotId;
  kind: "feature" | "egg";
  label: string;     // aria-label + tooltip
  short: string;     // اسم مختصر للشريط السفلي
  icon: string;      // إيموجي للشريط
  title: string;     // عنوان الـ overlay (للـ features)
  message?: string;  // رسالة الـ toast (للـ easter eggs)
  sfx: SfxName;
  // نسب مئوية من أبعاد صورة الغرفة (1659 × 948)
  x: number; y: number; w: number; h: number;
};

export const HOTSPOTS: Hotspot[] = [
  { id: "shelf",     kind: "feature", label: "رف الألعاب",       short: "الألعاب",   icon: "🎮", title: "الألعاب",       sfx: "click-soft", x: 0,    y: 7,    w: 16,  h: 62 },
  { id: "record",    kind: "feature", label: "الأسطوانة",        short: "أغنيتنا",   icon: "🎵", title: "أغنيتنا",       sfx: "click-soft", x: 16.2, y: 39,   w: 7.8, h: 13 },
  { id: "cinema",    kind: "feature", label: "السينما",          short: "السينما",   icon: "🎬", title: "السينما",       sfx: "click-soft", x: 18.3, y: 13.5, w: 4.8, h: 12 },
  { id: "polaroids", kind: "feature", label: "حيطة الذكريات",    short: "الذكريات",  icon: "🖼️", title: "حيطة الذكريات", sfx: "click-soft", x: 26,   y: 9.5,  w: 28.5, h: 19 },
  { id: "book",      kind: "feature", label: "الكتاب",           short: "الكتاب",    icon: "📖", title: "الكتاب",        sfx: "book-open",  x: 29.8, y: 37,   w: 11.8, h: 10 },
  { id: "computer",  kind: "feature", label: "الكمبيوتر القديم", short: "الكمبيوتر", icon: "💻", title: "ذكرياتنا",      sfx: "boot-chime", x: 47.5, y: 31,   w: 9.6, h: 15.5 },
  { id: "window",    kind: "feature", label: "الشباك",           short: "الشباك",    icon: "🌙", title: "سماء اللحظات",  sfx: "twinkle",    x: 57.5, y: 4.5,  w: 18,   h: 45.5 },
  { id: "door",      kind: "feature", label: "الباب",            short: "الباب",     icon: "🚪", title: "الباب",         sfx: "door-creak", x: 76.8, y: 4.5,  w: 17,   h: 63 },
  { id: "mailbox",   kind: "feature", label: "صندوق البريد",     short: "الرسايل",   icon: "💌", title: "الرسايل",       sfx: "mail-open",  x: 94.8, y: 22,   w: 5.2, h: 18 },

  // Easter eggs
  { id: "mug",   kind: "egg", label: "كوباية القهوة", short: "القهوة", icon: "☕", title: "", sfx: "click-soft", message: "لسه دافية… حد كان هنا من شوية ☕", x: 43.5, y: 40,   w: 3.2, h: 5 },
  { id: "plant", kind: "egg", label: "النبتة",         short: "النبتة", icon: "🌱", title: "", sfx: "click-soft", message: "النبتة بتقولك: اسقيني وأنا أكبّرلك الحب 🌱", x: 93,   y: 44,   w: 7,   h: 24 },
  { id: "frame", kind: "egg", label: "الإطار الصغير",  short: "الإطار", icon: "🪞", title: "", sfx: "click-soft", message: "الإطار ده مستني صورة لسه ما اتاخدتش 🤍", x: 18.8, y: 27.7, w: 3.6, h: 6.8 },
  { id: "koka",  kind: "egg", label: "كوكا",           short: "كوكا",   icon: "🧸", title: "", sfx: "click-soft", message: "كوكا بيقولك: الغرفة منوّرة بيكي 🤍", x: 37, y: 63, w: 11.5, h: 22 },
  { id: "loza",  kind: "egg", label: "لوزة",           short: "لوزة",   icon: "🌸", title: "", sfx: "click-soft", message: "لوزة هي بطلة الحكاية دي كلها ✨", x: 51, y: 63, w: 11.5, h: 22 },
];

/** ترتيب الجولة والتلميحات — الأركان الأساسية فقط. */
export const FEATURE_HINT_ORDER: HotspotId[] = ["book", "polaroids", "cinema", "mailbox", "record", "window", "computer", "shelf", "door"];

/** ترتيب الشريط السفلي. */
export const FEATURE_DOCK_ORDER: HotspotId[] = ["book", "polaroids", "cinema", "mailbox", "record", "window", "computer", "shelf", "door"];

export const ROOM_ASPECT = 1659 / 948;
