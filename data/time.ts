export const FRIENDS_SINCE = new Date("2025-08-25T00:00:00+03:00");
export const COUPLE_SINCE = new Date("2026-03-25T00:00:00+03:00");

export function diffYMD(from: Date, to: Date = new Date()) {
  let y = to.getFullYear() - from.getFullYear();
  let m = to.getMonth() - from.getMonth();
  let d = to.getDate() - from.getDate();
  if (d < 0) {
    m -= 1;
    d += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
  }
  if (m < 0) {
    y -= 1;
    m += 12;
  }
  return { y, m, d };
}

export const ar = (n: number) => n.toLocaleString("ar-EG");

export function formatSince(from: Date, to: Date = new Date()) {
  const { y, m, d } = diffYMD(from, to);
  const parts: string[] = [];
  if (y) parts.push(y === 1 ? "سنة" : y === 2 ? "سنتين" : `${ar(y)} سنين`);
  if (m) parts.push(m === 1 ? "شهر" : m === 2 ? "شهرين" : `${ar(m)} شهور`);
  if (d) parts.push(d === 1 ? "يوم" : d === 2 ? "يومين" : `${ar(d)} أيام`);
  return parts.join(" و");
}

export function formatSinceShort(from: Date, to: Date = new Date()) {
  const { y, m, d } = diffYMD(from, to);
  const parts: string[] = [];
  if (y) parts.push(`${ar(y)}س`);
  if (m) parts.push(`${ar(m)}ش`);
  if (d) parts.push(`${ar(d)}ي`);
  return parts.join(" و");
}
