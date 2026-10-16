import { NextRequest, NextResponse } from "next/server";
import { LETTERS } from "@/data/letters";

export async function GET() {
  const now = new Date();
  const letters = LETTERS.map((l) => ({
    id: l.id,
    slug: l.slug,
    title: l.title,
    unlockAt: l.unlockAt.toISOString(),
    sticker: l.sticker,
    kind: l.kind,
    body: now >= l.unlockAt ? l.body : null,
    openedAt: null,
  }));
  return NextResponse.json(letters);
}
