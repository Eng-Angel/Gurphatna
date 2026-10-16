import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { ACHIEVEMENT_KEYS } from "@/data/achievements";

export async function GET() {
  if (!isSupabaseConfigured) {
    return NextResponse.json([]);
  }
  const { data } = await supabase
    .from("achievements")
    .select("*")
    .in("key", ACHIEVEMENT_KEYS);
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }
  const body = (await req.json()) as { key?: string };
  if (!body.key || !ACHIEVEMENT_KEYS.includes(body.key)) {
    return NextResponse.json({ error: "Invalid achievement key" }, { status: 400 });
  }
  const { data, error } = await supabase
    .from("achievements")
    .upsert({ key: body.key, unlocked_at: new Date().toISOString() })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
