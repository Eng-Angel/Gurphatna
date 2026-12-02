/**
 * إسقاط واجهة الديسكتوب (DOM) على مستطيل المونيتور في العالم.
 *
 * بنسقط الأركان الأربعة للشاشة من كاميرا Three لكوردينات الشاشة، وبعدين
 * بنحسب الـhomography اللي بيحوّل مستطيل التصميم (1280×800) للرباعي
 * الناتج. الناتج بيتكتب كـmatrix3d على عنصر HTML عادي، فالمتصفح بيرسم
 * الواجهة كأنها ملزوقة على الشاشة — نص حقيقي، RTL، فيديو، وأحداث
 * ماوس/لمس شغالة، من غير render-to-texture.
 */

export type ScreenPoint = { x: number; y: number };

/**
 * بتحل نظام 8 معادلات لمعاملات الـhomography.
 * بترجع null لو الرباعي منحل (كاميرا شبه موازية للشاشة).
 */
function solve(tl: ScreenPoint, tr: ScreenPoint, bl: ScreenPoint, br: ScreenPoint) {
  const rows: number[][] = [];
  const rhs: number[] = [];

  const push = (X: number, Y: number, x: number, y: number) => {
    rows.push([X, Y, 1, 0, 0, 0, -X * x, -Y * x]);
    rhs.push(x);
    rows.push([0, 0, 0, X, Y, 1, -X * y, -Y * y]);
    rhs.push(y);
  };

  push(0, 0, tl.x, tl.y);
  push(0, 1, bl.x, bl.y);
  push(1, 0, tr.x, tr.y);
  push(1, 1, br.x, br.y);

  // حذف جاوس على مصفوفة 8×9.
  const n = 8;
  const m = rows.map((row, i) => [...row, rhs[i] ?? 0]);

  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let r = col + 1; r < n; r += 1) {
      if (Math.abs(m[r]![col]!) > Math.abs(m[pivot]![col]!)) pivot = r;
    }
    const pivotValue = m[pivot]![col]!;
    if (!Number.isFinite(pivotValue) || Math.abs(pivotValue) < 1e-9) return null;
    if (pivot !== col) {
      const tmp = m[pivot]!;
      m[pivot] = m[col]!;
      m[col] = tmp;
    }
    const rowCol = m[col]!;
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue;
      const factor = m[r]![col]! / rowCol[col]!;
      if (factor === 0) continue;
      for (let c = col; c <= n; c += 1) {
        m[r]![c]! -= factor * rowCol[c]!;
      }
    }
  }

  const out = new Array<number>(n);
  for (let i = 0; i < n; i += 1) {
    const value = m[i]![n]! / m[i]![i]!;
    if (!Number.isFinite(value)) return null;
    out[i] = value;
  }
  return out;
}

/**
 * بيرجع قيمة `transform` بتاعة CSS اللي بتلزق مستطيل `width×height`
 * على الرباعي المطلوب (بكسل الشاشة). بترجع null لو الرباعي مش صالح.
 */
export function quadTransform(
  corners: [ScreenPoint, ScreenPoint, ScreenPoint, ScreenPoint],
  width: number,
  height: number,
): string | null {
  const [tl, tr, bl, br] = corners;
  const area =
    (tr.x - tl.x) * (bl.y - tl.y) - (tr.y - tl.y) * (bl.x - tl.x);
  if (!Number.isFinite(area) || Math.abs(area) < 24) return null;

  const h = solve(tl, tr, bl, br);
  if (!h) return null;
  const [a, b, c, d, e, f, g, k] = h as [
    number, number, number, number, number, number, number, number,
  ];
  if (![a, b, c, d, e, f, g, k].every(Number.isFinite)) return null;

  // الـhomography محسوبة على وحدة 0..1، فبنعيد تحجيمها لبكسل التصميم.
  // x = (a*u + b*v + c) / (g*u + k*v + 1) where u = X/w, v = Y/h
  const m11 = a / width;
  const m21 = b / height;
  const m41 = c;
  const m12 = d / width;
  const m22 = e / height;
  const m42 = f;
  const m14 = g / width;
  const m24 = k / height;
  const m44 = 1;

  const values = [
    m11, m12, 0, m14,
    m21, m22, 0, m24,
    0, 0, 1, 0,
    m41, m42, 0, m44,
  ];
  return `matrix3d(${values.map((v) => Number(v.toFixed(6))).join(", ")})`;
}
