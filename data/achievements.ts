export type Achievement = {
  key: string;
  title: string;
  description: string;
  hint?: string;
  icon: string;
};

export const ACHIEVEMENTS: Achievement[] = [
  { key: "first_login", title: "وصّلتي!", description: "دخلت الموقع", hint: "جرّبي البوابة", icon: "🔑" },
  { key: "opened_gate", title: "فتاح القفل", description: "فتحتي البوابة", hint: "تاريخ أول رسالة", icon: "🔓" },
  { key: "opened_book", title: "فتحتي الحكاية", description: "فتحتي الكتاب", hint: "جربي المكتب", icon: "📖" },
  { key: "finished_book", title: "قرأتي للآخر", description: "وصلتي لآخر الكتاب", hint: "الكتاب على المكتب", icon: "📚" },
  { key: "saw_all_photos", title: "حيطة الذكريات", description: "شوفتي كل الصور", hint: "جربي حيطة الصور", icon: "🖼️" },
  { key: "watched_videos", title: "سينما لوزة", description: "شوفتي كل الفيديوهات", hint: "في حاجة على الحيطة", icon: "🎬" },
  { key: "first_letter", title: "أول ظرف", description: "فتحتي أول رسالة", hint: "صندوق البريد", icon: "💌" },
  { key: "guestbook", title: "ردّيتي", description: "كتبتي في الدفتر", hint: "جربي الدفتر", icon: "✍️" },
  { key: "wish_added", title: "حلم جديد", description: "أضفتي حلم", hint: "برطمان الأحلام", icon: "🫙" },
  { key: "terminal", title: "هكرة حب", description: "فتحتي التيرمينال", hint: "جربي الكمبيوتر", icon: "💻" },
  { key: "hozombol", title: "نداتيته باسمه", description: "كلمتي حوزومبول", hint: "دا المساعد", icon: "🤖" },
  { key: "memory_win", title: "ذاكرة حديد", description: "كسبتي لعبة الذاكرة", hint: "الألعاب", icon: "🧠" },
  { key: "quiz_perfect", title: "تعرفيني", description: "كويز ١٠ من ١٠", hint: "جرّبي الكويز", icon: "💯" },
  { key: "scratch", title: "خدشتي", description: "كشفتي كارت", hint: "في ألعاب", icon: "🎟️" },
  { key: "sky_complete", title: "سماء مكتملة", description: "كل نجوم الذكريات", hint: "جربي الشباك", icon: "🌌" },
  { key: "night_owl", title: "بومة الليل", description: "دخلتي بين ١٢ و١٢:١٠", hint: "وقت السهر", icon: "🦉" },
  { key: "konami", title: "مدمنة ألعاب", description: "السر المخفي", hint: "جرّبي ↑↑↓↓←→←→", icon: "🎮" },
  { key: "all_found", title: "الباب مفتوح", description: "كل أركان الغرفة", hint: "اكتشفي كل حاجة", icon: "🚪" },
];

export const ACHIEVEMENT_KEYS = ACHIEVEMENTS.map((a) => a.key);

export const ACHIEVEMENT_THRESHOLD = 16;
