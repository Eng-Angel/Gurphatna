/**
 * محتوى رسالة كوكا — الملف الوحيد اللي بيتغيّر لما النص النهائي يوصل.
 *
 * ⚠️ مفيش نص نهائي هنا عن قصد. الكائن ده متعمّد يكون `placeholder`
 * عشان ما نختارعش كلام على لسان كوكا. لما النص يوصل: غيّر `status`
 * لـ"ready" واملأ الحقول، وخلاص — التطبيق هيعرضه بتصميمه الكامل من
 * غير أي تعديل في كود الديسكتوب.
 */

export type KokaParagraph = {
  /** النص العربي — ده الأساس. */
  ar: string;
  /** اختياري: نسخة إنجليزية، بتظهر كسطر تاني بخط أصغر. */
  en?: string;
};

export type KokaLetter = {
  /** "placeholder" = لسه فيه نص نهائي. "ready" = اتعرض زي ما هو. */
  status: "placeholder" | "ready";
  /** اللي مكتوب على الظرف. */
  envelopeTitle: string;
  envelopeHint: string;
  /** فوق العنوان جوه الورقة. */
  eyebrow: string;
  title: string;
  /** أول سطر بعد العنوان، زي "لوزتي،". */
  opening: string;
  paragraphs: KokaParagraph[];
  closing: string;
  signature: string;
  /** ملاحظة أخيرة بعد التوقيع. */
  ps?: string;
  /** تاريخ الرسالة كما هيظهر على الورقة (اختياري). */
  dateLabel?: string;
};

export const KOKA_MESSAGE: KokaLetter = {
  status: "placeholder",
  envelopeTitle: "رسالة من كوكا",
  envelopeHint: "مقفولة… لسه بتتكتب",
  eyebrow: "من كوكا",
  title: "",
  opening: "",
  paragraphs: [],
  closing: "",
  signature: "كوكا",
};

export const isKokaMessageReady = (letter: KokaLetter = KOKA_MESSAGE) =>
  letter.status === "ready" &&
  (letter.paragraphs.length > 0 || letter.opening.trim().length > 0);
