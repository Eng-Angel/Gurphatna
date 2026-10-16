import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export async function GET() {
  if (!isSupabaseConfigured) {
    return NextResponse.json([]);
  }
  const { data } = await supabase
    .from("guestbook")
    .select("*")
    .order("created_at", { ascending: false });
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }
  const body = (await req.json()) as { author?: string; message?: string; mood?: string };
  if (!body.message) {
    return NextResponse.json({ error: "Missing message" }, { status: 400 });
  }
  const { data, error } = await supabase
    .from("guestbook")
    .insert({ author: body.author ?? "loza", message: body.message, mood: body.mood })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
