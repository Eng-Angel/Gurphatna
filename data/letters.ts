export type Letter = {
  id: string;
  slug: string;
  title: string;
  body: string;
  unlockAt: Date;
  sticker?: string;
  kind: "daily" | "occasion" | "special";
};

const now = new Date();
const future = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

export const LETTERS: Letter[] = [
  {
    id: "1",
    slug: "first-letter",
    title: "أول رسالة",
    body: "أهلًا يا لوزة،\n\nأنا مش عارف أبدأ منين، بس حبيت أقولك إن وجودك في حياتي بقى حاجة مش بتصدق.\n\nمن يوم ما دخلتِ، الدنيا بقت أحلى.",
    unlockAt: new Date("2025-08-25T00:00:00+03:00"),
    sticker: "heart",
    kind: "occasion",
  },
  {
    id: "2",
    slug: "random-1",
    title: "رسالة نهارده",
    body: "يا لوزة،\n\n想你想到心都融化了، وكل ما أفكر فيكِ بضحك لوحدي.\n\nأنتِ أحلى حاجة حصلتلي.",
    unlockAt: future(1),
    kind: "daily",
  },
  {
    id: "3",
    slug: "random-2",
    title: "رسالة من القلب",
    body: "اللي道上道说，\n\nكل لحظة معاكِ بتبقى أحلى من اللي قبلها. مش عارف أعمل إيه من كتر الحب.",
    unlockAt: future(2),
    kind: "daily",
  },
];
