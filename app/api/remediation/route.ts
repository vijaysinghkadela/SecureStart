import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(_req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("remediation_tasks")
    .select("*, findings(title, severity)")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const body = await req.json();

  const { data, error } = await supabase
    .from("remediation_tasks")
    .insert({
      organization_id: body.organization_id,
      assessment_id: body.assessment_id,
      finding_id: body.finding_id || null,
      title: body.title,
      description: body.description || null,
      priority: body.priority || "this_month",
      effort: body.effort || null,
      assigned_to: body.assigned_to || null,
      due_date: body.due_date || null,
      status: "open",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
