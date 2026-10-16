// كل نصوص الواجهة العربية هنا — مفيش نص عربي جوه ملفات المنطق.
export const COPY = {
  intro: {
    bubble: "أهلًا يا لوزة، الغرفة دي بتاعتك",
    skip: "تخطّي",
  },
  overlay: {
    close: "إغلاق",
    soon: "لسه بنجهّز الحاجة دي… قريب أوي 🤍",
  },
  sound: {
    muteLabel: "كتم الصوت",
    unmuteLabel: "تشغيل الصوت",
  },
  counter: {
    label: (found: number, total: number) => `اكتشفتي ${found.toLocaleString("ar-EG")} من ${total.toLocaleString("ar-EG")}`,
  },
  toast: {
    newFound: "اكتشاف جديد ✨",
  },
  characters: {
    koka: "كوكا",
    loza: "لوزة",
  },
  room: {
    aria: "غرفتنا",
  },
} as const;
