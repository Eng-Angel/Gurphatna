export type SkyMemory = {
  id: string;
  x: number;
  y: number;
  title: string;
  text: string;
  date?: string;
  photo?: string;
};

export const SKY_MEMORIES: SkyMemory[] = [
  {
    id: "star1",
    x: 20,
    y: 30,
    title: "أول يوم",
    text: "٢٥ أغسطس ٢٠٢٥ - اليوم اللي كل حاجة بدأت فيه",
    date: "٢٥/٨/٢٠٢٥",
  },
  {
    id: "star2",
    x: 35,
    y: 45,
    title: "أول بكاء",
    text: "من الفرحة أو من ضحك؟ محدش يعرف",
  },
  {
    id: "star3",
    x: 50,
    y: 25,
    title: "أول吻",
    text: "صباح يوم اربعاء من أحلى الأيام",
    date: "٢٥/٣/٢٠٢٦",
  },
  {
    id: "star4",
    x: 65,
    y: 40,
    title: "أول خروج",
    text: "برضو مش فاكر؟ جرّب تسألني",
  },
  {
    id: "star5",
    x: 75,
    y: 55,
    title: "أول موقف",
    text: "كان وقتها واقف جنبي وأنا بأصلي",
  },
  {
    id: "star6",
    x: 25,
    y: 60,
    title: "أول ليلة سهر",
    text: "لما اتصلنا لحد الصبح وعمره ما يئست",
  },
];
