import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(_req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { searchParams } = new URL(_req.url);
  const findingId = searchParams.get("finding_id");

  let query = supabase.from("evidence_items").select("*, findings(*)").is("deleted_at", null);
  if (findingId) query = query.eq("finding_id", findingId);

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const body = await req.json();

  const { data, error } = await supabase
    .from("evidence_items")
    .insert({
      finding_id: body.finding_id,
      organization_id: body.organization_id,
      evidence_type: body.evidence_type || body.type || "document",
      description: body.description,
      file_url: body.file_url || null,
      uploaded_by: body.uploaded_by || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
