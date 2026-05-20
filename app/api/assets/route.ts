import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(_req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { searchParams } = new URL(_req.url);
  const assessmentId = searchParams.get("assessment_id");

  let query = supabase.from("assets").select("*").is("deleted_at", null);
  if (assessmentId) query = query.eq("assessment_id", assessmentId);

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const body = await req.json();

  const { data, error } = await supabase
    .from("assets")
    .insert({
      organization_id: body.organization_id,
      assessment_id: body.assessment_id || null,
      asset_type: body.asset_type,
      name: body.name,
      value: body.value || null,
      owner: body.owner || null,
      exposure: body.exposure || null,
      source: body.source || "manual",
      notes: body.notes || null,
      status: "active",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
