"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function NewReportPage() {
  const router = useRouter();
  const [assessments, setAssessments] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    assessment_id: "",
    format: "docx",
    include_evidence: true,
    include_remediation: true,
  });

  useEffect(() => {
    fetch("/api/assessments").then(r => r.json()).then(setAssessments);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/reports/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `assessment-report-${form.assessment_id}.${form.format}`;
      a.click();
      window.URL.revokeObjectURL(url);
      router.push("/reports");
    }
    setSubmitting(false);
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6">Generate Report</h1>
      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg border">
        <div>
          <label className="block text-sm font-medium mb-1">Assessment</label>
          <select className="w-full border rounded-lg p-2 text-sm" value={form.assessment_id}
                  onChange={e => setForm(f => ({ ...f, assessment_id: e.target.value }))} required>
            <option value="">Select assessment...</option>
            {assessments.map((a: any) => (
              <option key={a.id} value={a.id}>{a.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Format</label>
          <select className="w-full border rounded-lg p-2 text-sm" value={form.format}
                  onChange={e => setForm(f => ({ ...f, format: e.target.value }))}>
            <option value="docx">DOCX</option>
            <option value="pdf">PDF</option>
            <option value="html">HTML</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="evidence" checked={form.include_evidence}
                 onChange={e => setForm(f => ({ ...f, include_evidence: e.target.checked }))} />
          <label htmlFor="evidence" className="text-sm">Include evidence items</label>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="remediation" checked={form.include_remediation}
                 onChange={e => setForm(f => ({ ...f, include_remediation: e.target.checked }))} />
          <label htmlFor="remediation" className="text-sm">Include remediation plan</label>
        </div>
        <button type="submit" disabled={submitting}
                className="px-6 py-2 bg-mta-red text-white rounded-lg text-sm hover:bg-red-800 disabled:opacity-50">
          {submitting ? "Generating..." : "Generate Report"}
        </button>
      </form>
    </div>
  );
}
