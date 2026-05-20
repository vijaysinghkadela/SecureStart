import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { generateReport } from "@/lib/report-generator";

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const body = await req.json();

  const { data: assessment } = await supabase
    .from("assessments")
    .select("*, client_profiles(*)")
    .eq("id", body.assessmentId)
    .single();

  if (!assessment) {
    return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  }

  const { data: findingSet } = await supabase
    .from("findings")
    .select("*")
    .eq("assessment_id", body.assessmentId)
    .is("deleted_at", null);

  const { data: remediationSet } = await supabase
    .from("remediation_tasks")
    .select("*")
    .eq("assessment_id", body.assessmentId)
    .is("deleted_at", null);

  const { data: complianceSet } = await supabase
    .from("compliance_checks")
    .select("*")
    .eq("assessment_id", body.assessmentId);

  const { data: assetSet } = await supabase
    .from("assets")
    .select("*")
    .eq("assessment_id", body.assessmentId)
    .is("deleted_at", null);

  const buffer = await generateReport({
    assessment: assessment as any,
    client: (assessment as any).client_profiles,
    findingSet: findingSet || [],
    remediationSet: remediationSet || [],
    complianceSet: complianceSet || [],
    assetSet: assetSet || [],
  });

  const fileName = `reports/${body.assessmentId}-${Date.now()}.docx`;
  const { error: uploadError } = await supabase.storage
    .from("report_exports")
    .upload(fileName, buffer, {
      contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  await supabase.from("report_exports").insert({
    organization_id: assessment.organization_id,
    assessment_id: body.assessmentId,
    report_type: "full",
    format: "docx",
    file_path: fileName,
    file_size: buffer.length,
    status: "completed",
  });

  return NextResponse.json({ success: true, fileName, size: buffer.length });
}
