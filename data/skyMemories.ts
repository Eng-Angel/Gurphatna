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
    text: "٢٥ أغسطس ٢٠٢٥ — اليوم اللي كل حاجة بدأت فيه. أول رسالة، وأول مرة حسّيت إن في حد مميز بيتكلم معايا.",
    date: "٢٥/٨/٢٠٢٥",
    photo: "/photos/photo1.jpg",
  },
  {
    id: "star2",
    x: 35,
    y: 45,
    title: "أول ضحكة",
    text: "من الفرحة ولا من الضحك؟ محدش يعرف… بس أنا عارف إن ضحكتك بقت أحلى حاجة في يومي.",
    date: "٢٠٢٥",
  },
  {
    id: "star3",
    x: 50,
    y: 25,
    title: "أول بوسة",
    text: "صباح يوم أربعاء من أحلى الأيام. لسه فاكر إحساس إيدك في إيدي.",
    date: "٢٥/٣/٢٠٢٦",
    photo: "/photos/photo2.jpg",
  },
  {
    id: "star4",
    x: 65,
    y: 40,
    title: "أول خروج",
    text: "أول مرة نخرج سوا ونقعد نضحك على كل حاجة… حتى على الحاجة اللي مش مضحكة.",
  },
  {
    id: "star5",
    x: 75,
    y: 55,
    title: "أول موقف",
    text: "كان وقتها واقف جنبي وأنا بأصلي، وسبت الدنيا كلها. من يومها وأنا مطمنة.",
  },
  {
    id: "star6",
    x: 25,
    y: 60,
    title: "أول ليلة سهر",
    text: "لما اتكلمنا لحد الصبح، وعمره ما يئست من كلامي ولا من أسئلتي.",
  },
];
