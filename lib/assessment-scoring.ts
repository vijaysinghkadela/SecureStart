// Adds calculateAssessmentScore for the webhook route
// Re-exports all scoring functions
export {
  calculateFindingScore,
  getSeverity,
  getOverallPosture,
  getPostureColor,
  getSeverityColor,
  generateBreakdown,
} from "./scoring";
export type { ScoringFactors, ScoreResult, RiskSeverity, RiskPosture } from "./scoring";

import { createClient } from "@supabase/supabase-js";

interface SupabaseClient {
  from: (table: string) => any;
}

export async function calculateAssessmentScore(
  assessmentId: string,
  supabaseClient?: SupabaseClient
): Promise<{ averageScore: number; posture: string }> {
  const supabase = supabaseClient || createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { calculateFindingScore, getOverallPosture } = await import("./scoring");

  const { data: findings } = await supabase
    .from("findings")
    .select("score, severity, exposure_score, impact_score, likelihood_score, control_score, recovery_score, compliance_score")
    .eq("assessment_id", assessmentId)
    .is("deleted_at", null);

  if (!findings || findings.length === 0) {
    const { data: assessment } = await supabase
      .from("assessments")
      .update({
        overall_score: 0,
        overall_posture: "green",
        critical_count: 0,
        high_count: 0,
        medium_count: 0,
        low_count: 0,
      })
      .eq("id", assessmentId)
      .select()
      .single();

    return { averageScore: 0, posture: "green" };
  }

  let totalScore = 0;
  let crit = 0, high = 0, med = 0, low = 0;

  for (const f of findings) {
    if (f.score) {
      totalScore += f.score;
    } else if (f.exposure_score != null) {
      const result = calculateFindingScore({
        exposure: f.exposure_score,
        likelihood: f.likelihood_score || 5,
        impact: f.impact_score || 5,
        control: f.control_score || 5,
        recovery: f.recovery_score || 5,
        compliance: f.compliance_score || 5,
      });
      totalScore += result.score;
    }

    if (f.severity === "critical") crit++;
    else if (f.severity === "high") high++;
    else if (f.severity === "medium") med++;
    else if (f.severity === "low") low++;
  }

  const avg = Math.round((totalScore / findings.length) * 10) / 10;
  const posture = getOverallPosture(findings.map((f: any) => ({ score: f.score })));

  await supabase
    .from("assessments")
    .update({
      overall_score: avg,
      overall_posture: posture.posture,
      critical_count: crit,
      high_count: high,
      medium_count: med,
      low_count: low,
    })
    .eq("id", assessmentId);

  return { averageScore: avg, posture: posture.posture };
}
