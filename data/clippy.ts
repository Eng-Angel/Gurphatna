export type ClippyLine = {
  text: string;
  trigger?: string;
};

export const CLIPPY_LINES: ClippyLine[] = [
  { text: "شكلك بتدوري على حاجة... جربي الشباك 😏" },
  { text: "سمعت إن في ظرف مقفول لسه بيستنى ميعاده." },
  { text: "ماما قالتلي أقولك: كلي كويس." },
  { text: "الصور على الحيطة بتتبسم لما حد يبصلها." },
  { text: "لو لقيتي النبتة بتتحرك، ماتخافوش. دي أنا." },
  { text: "٧ ضغطات على النبتة... مجرد تجربة." },
  { text: "الكمبيوتر ده فيه أسرار... جربي تكتب help" },
  { text: "الباب مفتوح! جرّبي الباب" },
  { text: "الكويز في رف الألعاب... وأنا متأكد إنك هتجاوبي صح." },
  { text: "حبيبتك لوزة هي أحلى حاجة في الغرفة دي." },
];

export function getRandomClippyLine(): ClippyLine {
  return CLIPPY_LINES[Math.floor(Math.random() * CLIPPY_LINES.length)] ?? CLIPPY_LINES[0]!;
}
