"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/header";

export default function AssessmentsPage() {
  const router = useRouter();
  const [assessments, setAssessments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/assessments")
      .then(r => r.json())
      .then(data => { setAssessments(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <Header title="Assessments" description="Security assessments across clients" />

      <div className="p-6">
        <div className="flex justify-end mb-4">
          <button onClick={() => router.push("/assessments/new")}
                  className="bg-mta-red text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-800 transition-colors">
            + New Assessment
          </button>
        </div>

        {loading ? <div className="text-center py-12 text-gray-500">Loading...</div> : (
          <div className="space-y-3">
            {assessments.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl border text-gray-500">No assessments yet</div>
            )}
            {assessments.map((a: any) => (
              <div key={a.id} onClick={() => router.push(`/assessments/${a.id}`)}
                   className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 hover:border-mta-red/30 transition-colors cursor-pointer">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-lg ${
                  a.overall_posture === "red" ? "bg-red-600" : a.overall_posture === "amber" ? "bg-amber-500" : "bg-emerald-500"
                }`}>
                  {a.overall_score ?? "--"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900">{a.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {a.assessment_type} &middot; {new Date(a.created_at).toLocaleDateString()}
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                  a.overall_posture === "red" ? "bg-red-100 text-red-800 border-red-200" : a.overall_posture === "amber" ? "bg-amber-100 text-amber-800 border-amber-200" : "bg-emerald-100 text-emerald-800 border-emerald-200"
                }`}>{a.overall_posture || "unknown"}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
