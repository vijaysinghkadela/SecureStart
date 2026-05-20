import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { calculateFindingScore, type ScoringFactors } from "@/lib/scoring";

export async function GET(_req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("findings")
    .select("*, assets(name)")
    .is("deleted_at", null)
    .order("score", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const body = await req.json();

  const factors: ScoringFactors = {
    exposure: body.exposure_score || 5,
    impact: body.impact_score || 5,
    likelihood: body.likelihood_score || 5,
    control: body.control_score || 5,
    recovery: body.recovery_score || 5,
    compliance: body.compliance_score || 5,
  };

  const { score, severity } = calculateFindingScore(factors);

  const { data, error } = await supabase
    .from("findings")
    .insert({
      organization_id: body.organization_id,
      assessment_id: body.assessment_id,
      asset_id: body.asset_id || null,
      title: body.title,
      category: body.category || null,
      description: body.description || null,
      severity,
      score,
      exposure_score: factors.exposure,
      impact_score: factors.impact,
      likelihood_score: factors.likelihood,
      control_score: factors.control,
      recovery_score: factors.recovery,
      compliance_score: factors.compliance,
      business_impact: body.business_impact || null,
      remediation_guidance: body.remediation_guidance || null,
      status: "open",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
