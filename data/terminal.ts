export type TerminalCommand = {
  cmd: string;
  description: string;
  response: string | ((args: string) => string);
};

export const TERMINAL_COMMANDS: TerminalCommand[] = [
  { cmd: "help", description: "قايمة الأوامر", response: "الأوامر المتاحة: help, whoami, love --status, date --us, ls, cat, open, play, sudo, clear" },
  { cmd: "whoami", description: "مين اللي واقف", response: "حوزومبول" },
  { cmd: "love --status", description: "حالة الحب", response: () => "الحالة: مستقرة جدًا. ❤️" },
  { cmd: "date --us", description: "التواريخ المهمة", response: "٢٥/٨ بدأنا نتكلم، ٢٥/٣ بدأنا نحب. شكلي بحب رقم ٢٥ 😏" },
  { cmd: "ls", description: "قايمة ملفات", response: "memories/  letters/  secrets/  bus_rides/" },
  { cmd: "cat first_message.txt", description: "أول رسالة", response: "» في ٢٥ أغسطس، دخلت حياتي كنور..." },
  { cmd: "open book", description: "افتح الكتاب", response: "📖" },
  { cmd: "play song", description: "شغل الأغنية", response: "🎵" },
  { cmd: "sudo kiss", description: "قبلة", response: "Permission denied. جربي تطلبي بأدب 😌" },
  { cmd: "clear", description: "امسح الشاشة", response: "" },
];

export const TERMINAL_SECRETS = [
  { pattern: "konami", response: "🎮 إنجاز سري: مدمنة ألعاب!" },
  { pattern: "matrix", response: "🌸 مطر قلوب... 💕" },
  { pattern: "ping loza", response: "Reply from لوزة: time<1ms (قلبي قريب منك)" },
  { pattern: "rm -rf fights", response: "تم المسح بنجاح. الذاكرة الجديدة: صفر خناقات." },
];
