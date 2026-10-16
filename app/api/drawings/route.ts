import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export async function GET() {
  if (!isSupabaseConfigured) {
    return NextResponse.json([]);
  }
  const { data } = await supabase
    .from("drawings")
    .select("*")
    .order("created_at", { ascending: false });
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }
  const body = (await req.json()) as { author?: string; storage_path?: string };
  if (!body.storage_path) {
    return NextResponse.json({ error: "Missing storage_path" }, { status: 400 });
  }
  const { data, error } = await supabase
    .from("drawings")
    .insert({ author: body.author ?? "loza", storage_path: body.storage_path })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
