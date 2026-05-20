"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/header";
import SeverityPill from "@/components/findings/severity-pill";

export default function FindingsPage() {
  const router = useRouter();
  const [findings, setFindings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetch("/api/findings")
      .then(r => r.json())
      .then(data => { setFindings(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = filter === "All" ? findings : findings.filter(f => f.severity === filter.toLowerCase());

  return (
    <div>
      <Header title="Findings" description="Review and triage security findings" />

      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          {["All", "Critical", "High", "Medium", "Low"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      filter === f ? "bg-mta-red text-white border-mta-red" : "bg-white text-gray-600 border-gray-200 hover:border-mta-red/30"
                    }`}>
              {f}
            </button>
          ))}
        </div>

        {loading ? <div className="text-center py-12 text-gray-500">Loading...</div> : (
          <div className="overflow-x-auto bg-white rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {["Severity", "Finding", "Category", "Status", "Score"].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-medium text-gray-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-12 text-gray-500">No findings</td></tr>
                )}
                {filtered.map((f: any) => (
                  <tr key={f.id} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                      onClick={() => router.push(`/findings/${f.id}`)}>
                    <td className="px-4 py-3"><SeverityPill severity={f.severity} /></td>
                    <td className="px-4 py-3 font-medium text-gray-900">{f.title}</td>
                    <td className="px-4 py-3 text-gray-600">{f.category}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                        f.status === "open" ? "bg-red-50 text-red-700" : f.status === "in_progress" ? "bg-blue-50 text-blue-700" : "bg-green-50 text-green-700"
                      }`}>{f.status.replace("_", " ")}</span>
                    </td>
                    <td className="px-4 py-3 font-bold text-gray-900">{f.score ?? "--"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
