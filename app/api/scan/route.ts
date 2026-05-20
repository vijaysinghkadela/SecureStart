import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const body = await req.json();

  if (!body.assessment_id) {
    return NextResponse.json({ error: "assessment_id is required" }, { status: 400 });
  }

  const { data: assessment, error: assessErr } = await supabase
    .from("assessments")
    .select("organization_id")
    .eq("id", body.assessment_id)
    .single();

  if (assessErr || !assessment) {
    return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  }

  const { data: scanJob, error: jobErr } = await supabase
    .from("scan_jobs")
    .insert({
      assessment_id: body.assessment_id,
      organization_id: assessment.organization_id,
      status: "pending",
      scan_type: body.scan_type || "full",
      created_by: body.created_by || null,
    })
    .select()
    .single();

  if (jobErr) {
    return NextResponse.json({ error: jobErr.message }, { status: 500 });
  }

  const { ScannerOrchestrator } = await import("@/lib/scanner/orchestrator");
  const orchestrator = new ScannerOrchestrator();
  orchestrator.runScan({ type: body.scan_type || "full", target: body.target || "" })
    .then(async (results) => {
      for (const result of results) {
        await supabase.from("scan_results").insert({
          scan_job_id: scanJob.id,
          organization_id: assessment.organization_id,
          check_name: result.checkName,
          status: result.status,
          title: result.title,
          description: result.description,
          severity: result.severity,
          raw_result: result.raw,
        });
      }
      await supabase.from("scan_jobs").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", scanJob.id);
    })
    .catch(async () => {
      await supabase.from("scan_jobs").update({ status: "failed" }).eq("id", scanJob.id);
    });

  return NextResponse.json({ scan_job: scanJob, message: "Scan started" }, { status: 202 });
}
