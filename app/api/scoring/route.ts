import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { calculateFindingScore, getOverallPosture, type ScoringFactors } from "@/lib/scoring";

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const body = await req.json();

  if (body.assessmentId) {
    const { data: findings } = await supabase
      .from("findings")
      .select("id, exposure_score, impact_score, likelihood_score, control_score, recovery_score, compliance_score, score")
      .eq("assessment_id", body.assessmentId)
      .is("deleted_at", null);

    if (!findings) {
      return NextResponse.json({ error: "No findings found" }, { status: 404 });
    }

    for (const finding of findings) {
      if (
        finding.exposure_score && finding.impact_score &&
        finding.likelihood_score && finding.control_score &&
        finding.recovery_score && finding.compliance_score
      ) {
        const result = calculateFindingScore({
          exposure: finding.exposure_score,
          impact: finding.impact_score,
          likelihood: finding.likelihood_score,
          control: finding.control_score,
          recovery: finding.recovery_score,
          compliance: finding.compliance_score,
        });

        await supabase.from("findings").update({ score: result.score, severity: result.severity }).eq("id", finding.id);
      }
    }

    const { data: updatedFindings } = await supabase
      .from("findings")
      .select("score")
      .eq("assessment_id", body.assessmentId)
      .is("deleted_at", null)
      .not("status", "in", "('false_positive','closed')");

    const posture = getOverallPosture(updatedFindings || []);
    await supabase.from("assessments").update({ overall_score: posture.averageScore, overall_posture: posture.posture }).eq("id", body.assessmentId);

    return NextResponse.json({ success: true, ...posture });
  }

  if (body.factors) {
    const result = calculateFindingScore(body.factors as ScoringFactors);
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}
