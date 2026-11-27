import { NextRequest, NextResponse } from "next/server";

const COOKIE = "loza_session";
const PUBLIC_PREFIXES = [
  "/gate",
  "/api/gate",
  "/_next",
  "/favicon",
  "/icon",
  "/apple-icon",
  "/icons",
  "/fonts",
  "/room",
  "/stickers/gate",
  "/manifest",
  "/robots.txt",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) return NextResponse.next();

  const expected = process.env.SESSION_TOKEN;
  const token = req.cookies.get(COOKIE)?.value;
  if (!expected || !token || token !== expected) {
    return NextResponse.redirect(new URL("/gate", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
