export type Achievement = {
  key: string;
  title: string;
  description: string;
  hint?: string;
};

export const ACHIEVEMENTS: Achievement[] = [
  { key: "first_login", title: "وصّلتي!", description: "دخلت الموقع", hint: "جرّبي البوابة" },
  { key: "opened_gate", title: "فتاح القفل", description: "فتحتي البوابة", hint: "تاريخ أول رسالة" },
  { key: "opened_book", title: "فتحتي الحكاية", description: "فتحتي الكتاب", hint: "جربي المكتب" },
  { key: "finished_book", title: "قرأتي للآخر", description: "وصلتي لآخر الكتاب", hint: "الكتاب على المكتب" },
  { key: "saw_all_photos", title: "حيطة الذكريات", description: "شوفتي كل الصور", hint: "جربي حيطة الصور" },
  { key: "watched_videos", title: "سينما لوزة", description: "شوفتي الفيديوهين", hint: "في حاجة على الحيطة" },
  { key: "first_letter", title: "أول ظرف", description: "فتحتي أول رسالة", hint: "صندوق البريد" },
  { key: "guestbook", title: "ردّيتي", description: "كتبتي في الدفتر", hint: "جربي الدفتر" },
  { key: "wish_added", title: "حلم جديد", description: "أضفتي حلم", hint: "برطمان الأحلام" },
  { key: "terminal", title: "هكرة حب", description: "فتحتي التيرمينال", hint: "جربي الكمبيوتر" },
  { key: "hozombol", title: "نداتيته باسمه", description: "ضغطتي على حوزومبول", hint: "دا المساعد" },
  { key: "memory_win", title: "ذاكرة حديد", description: "كسبتي لعبة الذاكرة", hint: "الألعاب" },
  { key: "quiz_perfect", title: "تعرفيني", description: "كويز ١٠ من ١٠", hint: "جرّبي الكويز" },
  { key: "scratch", title: "خدشتي", description: "كشفتي كارت", hint: "في ألعاب" },
  { key: "sky_complete", title: "سماء مكتملة", description: "كل نجوم الذكريات", hint: "جربي الشباك" },
  { key: "night_owl", title: "بومة الليل", description: "دخلتي بين ١٢ و١٢:١٠", hint: "وقت السهر" },
  { key: "konami", title: "مدمنة ألعاب", description: "السر المخفي", hint: "جرّبي ↑↑↓↓←→←→" },
  { key: "all_found", title: "الباب مفتوح", description: "٦٠٪ من الاكتشافات", hint: "اكتشفي كل حاجة" },
];

export const ACHIEVEMENT_KEYS = ACHIEVEMENTS.map((a) => a.key);

export const ACHIEVEMENT_THRESHOLD = 16;
