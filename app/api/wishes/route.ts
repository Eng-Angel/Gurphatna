import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export async function GET() {
  if (!isSupabaseConfigured) {
    return NextResponse.json([]);
  }
  const { data } = await supabase
    .from("wishes")
    .select("*")
    .order("created_at", { ascending: false });
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }
  const body = (await req.json()) as { text?: string; added_by?: string };
  if (!body.text) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }
  const { data, error } = await supabase
    .from("wishes")
    .insert({ text: body.text, added_by: body.added_by ?? "loza" })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }
  const body = (await req.json()) as { id?: string; done?: boolean };
  if (!body.id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const { data, error } = await supabase
    .from("wishes")
    .update({ done: body.done, done_at: body.done ? new Date().toISOString() : null })
    .eq("id", body.id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
