import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const supabase = createAdminClient();
  const body = await req.json();
  const signature = req.headers.get("x-webhook-signature") || "";

  if (process.env.WEBHOOK_SECRET) {
    const expected = Buffer.from(process.env.WEBHOOK_SECRET);
    const actual = Buffer.from(signature);
    const ok = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    if (!ok) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const { assessment_id, scan_job_id } = body;

  if (!assessment_id) {
    return NextResponse.json({ error: "assessment_id is required" }, { status: 400 });
  }

  try {
    const { calculateAssessmentScore } = await import("@/lib/assessment-scoring");
    await calculateAssessmentScore(assessment_id, supabase);

    const { data: assessment } = await supabase
      .from("assessments")
      .select("*, client_profiles(*)")
      .eq("id", assessment_id)
      .single();

    if (assessment) {
      await supabase.from("notifications").insert({
        organization_id: assessment.organization_id,
        profile_id: null,
        title: `Assessment completed: ${assessment.title}`,
        message: `Score: ${assessment.overall_score}/100 — Posture: ${assessment.overall_posture}`,
        type: "assessment_completed",
        severity: assessment.overall_posture === "red" ? "high" : "info",
      });
    }

    if (scan_job_id) {
      await supabase
        .from("scan_jobs")
        .update({ status: "completed", completed_at: new Date().toISOString() })
        .eq("id", scan_job_id);
    }

    return NextResponse.json({ success: true, assessment_id, score: assessment?.overall_score });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
