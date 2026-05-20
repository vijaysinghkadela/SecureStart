import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(_req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("compliance_checks")
    .select("*")
    .order("framework", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const body = await req.json();

  const { data, error } = await supabase
    .from("compliance_checks")
    .insert({
      organization_id: body.organization_id,
      assessment_id: body.assessment_id,
      framework: body.framework,
      check_id: body.check_id,
      title: body.title,
      description: body.description || null,
      status: "not_assessed",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
