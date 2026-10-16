import type { SfxName } from "@/lib/sound";

export type HotspotId =
  | "book" | "computer" | "polaroids" | "cinema" | "window"
  | "mailbox" | "record" | "shelf" | "door"
  | "mug" | "plant" | "frame";

export type Hotspot = {
  id: HotspotId;
  kind: "feature" | "egg";
  label: string;     // aria-label + tooltip
  title: string;     // عنوان الـ overlay (للـ features)
  message?: string;  // رسالة الـ toast (للـ easter eggs)
  sfx: SfxName;
  // نسب مئوية من أبعاد صورة الغرفة (1659 × 948)
  x: number; y: number; w: number; h: number;
};

export const HOTSPOTS: Hotspot[] = [
  { id: "shelf",     kind: "feature", label: "رف الألعاب",       title: "الألعاب",          sfx: "click-soft", x: 0,    y: 7,    w: 16,  h: 62 },
  { id: "record",    kind: "feature", label: "الأسطوانة",        title: "أغنيتنا",          sfx: "click-soft", x: 16.2, y: 39,   w: 7.8, h: 13 },
  { id: "cinema",    kind: "feature", label: "السينما",          title: "السينما",          sfx: "click-soft", x: 18.3, y: 13.5, w: 4.8, h: 12 },
  { id: "polaroids", kind: "feature", label: "حيطة الذكريات",    title: "حيطة الذكريات",    sfx: "click-soft", x: 26,   y: 9.5,  w: 28.5, h: 19 },
  { id: "book",      kind: "feature", label: "الكتاب",           title: "الكتاب",           sfx: "book-open",  x: 29.8, y: 37,   w: 11.8, h: 10 },
  { id: "computer",  kind: "feature", label: "الكمبيوتر القديم", title: "ذكرياتنا",         sfx: "boot-chime", x: 47.5, y: 31,   w: 9.6, h: 15.5 },
  { id: "window",    kind: "feature", label: "الشباك",           title: "سماء اللحظات",     sfx: "twinkle",    x: 58.6, y: 5.5,  w: 16.3, h: 41.5 },
  { id: "door",      kind: "feature", label: "الباب",            title: "الباب",            sfx: "door-creak", x: 78,   y: 7,    w: 15.8, h: 59.5 },
  { id: "mailbox",   kind: "feature", label: "صندوق البريد",     title: "الرسايل",          sfx: "mail-open",  x: 94.8, y: 22,   w: 5.2, h: 18 },

  // Easter eggs
  { id: "mug",   kind: "egg", label: "كوباية القهوة", title: "", sfx: "click-soft", message: "لسه دافية… حد كان هنا من شوية ☕", x: 43.5, y: 40,   w: 3.2, h: 5 },
  { id: "plant", kind: "egg", label: "النبتة",         title: "", sfx: "click-soft", message: "النبتة بتقولك: اسقيني وأنا أكبّرلك الحب 🌱", x: 93,   y: 44,   w: 7,   h: 24 },
  { id: "frame", kind: "egg", label: "الإطار الصغير",  title: "", sfx: "click-soft", message: "الإطار ده مستني صورة لسه ما اتاخدتش 🤍", x: 18.8, y: 27.7, w: 3.6, h: 6.8 },
];

export const FEATURE_HINT_ORDER: HotspotId[] = ["book", "computer", "polaroids", "mailbox", "window", "record", "shelf", "cinema", "door"];

export const ROOM_ASPECT = 1659 / 948;
