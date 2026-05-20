"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/header";

export default function ReportsPage() {
  const router = useRouter();
  const [assessments, setAssessments] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [selected, setSelected] = useState("");
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/assessments").then(r => r.json()),
      fetch("/api/reports").then(r => r.json()),
    ]).then(([a, r]) => {
      setAssessments(a);
      setReports(r);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  async function handleGenerate() {
    if (!selected) return;
    setGenerating(true);
    const res = await fetch("/api/reports/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assessment_id: selected, format: "docx" }),
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report-${selected}.docx`;
      a.click();
      window.URL.revokeObjectURL(url);
      // Refresh reports list
      const r = await fetch("/api/reports").then(r => r.json());
      setReports(r);
    }
    setGenerating(false);
  }

  return (
    <div>
      <Header title="Reports" description="Generate and export assessment reports" />

      <div className="p-6">
        {loading ? <div className="text-center py-12 text-gray-500">Loading...</div> : (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
              <h2 className="text-base font-semibold text-gray-900 mb-2">Generate Report</h2>
              <p className="text-sm text-gray-500 mb-4">Create a branded DOCX report for your assessment.</p>
              <div className="flex items-center gap-3">
                <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                        value={selected} onChange={e => setSelected(e.target.value)}>
                  <option value="">Select assessment...</option>
                  {assessments.map((a: any) => (
                    <option key={a.id} value={a.id}>{a.title}</option>
                  ))}
                </select>
                <button onClick={handleGenerate} disabled={!selected || generating}
                        className="bg-mta-red text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-800 transition-colors disabled:opacity-50">
                  {generating ? "Generating..." : "Generate DOCX"}
                </button>
              </div>
            </div>

            <h3 className="text-sm font-semibold text-gray-900 mb-3">Previous Reports</h3>
            <div className="overflow-x-auto bg-white rounded-xl border border-gray-200">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {["Report", "Format", "Date", "Actions"].map(h => (
                      <th key={h} className="text-left px-4 py-3 font-medium text-gray-600">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reports.length === 0 && (
                    <tr><td colSpan={4} className="text-center py-12 text-gray-500">No reports yet</td></tr>
                  )}
                  {reports.map((r: any) => (
                    <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{r.title}</td>
                      <td className="px-4 py-3 text-gray-600">{r.format?.toUpperCase()}</td>
                      <td className="px-4 py-3 text-gray-600">{new Date(r.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        {r.file_url ? (
                          <a href={r.file_url} download
                             className="text-mta-red text-xs font-medium hover:underline">Download</a>
                        ) : (
                          <span className="text-xs text-gray-400">Pending</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
