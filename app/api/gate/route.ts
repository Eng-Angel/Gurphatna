import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";

export const runtime = "nodejs";

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";

const toLatinDigits = (s: string) =>
  s
    .replace(/[٠-٩]/g, (d) => String(ARABIC_INDIC.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(PERSIAN.indexOf(d)));

// محاولات فاشلة لكل IP — in-memory كفاية للمرحلة دي (بتتصفّر لما السيرفر يعيد التشغيل)
const attempts = new Map<string, { n: number; t: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;

export async function POST(req: NextRequest) {
  const sessionToken = process.env.SESSION_TOKEN;
  const expectedHex = process.env.GATE_PASSWORD_SHA256;
  if (!sessionToken || !expectedHex) {
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const rec = attempts.get(ip);
  const active = rec && now - rec.t < WINDOW_MS ? rec : undefined;

  if (active && active.n >= MAX_FAILS) {
    return NextResponse.json({ ok: false, locked: true }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as { password?: unknown };
  const digits = toLatinDigits(String(body.password ?? "")).replace(/\D/g, "");
  const given = createHash("sha256").update(digits).digest();
  const expected = Buffer.from(expectedHex, "hex");

  const ok = given.length === expected.length && timingSafeEqual(given, expected);
  if (!ok) {
    attempts.set(ip, { n: (active?.n ?? 0) + 1, t: active?.t ?? now });
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set("loza_session", sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 180,
    path: "/",
  });
  return res;
}
