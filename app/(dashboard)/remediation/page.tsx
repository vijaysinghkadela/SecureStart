"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/header";
import SeverityPill from "@/components/findings/severity-pill";

export default function RemediationPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/remediation")
      .then(r => r.json())
      .then(data => { setTasks(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const priorities = ["immediate", "this_month", "this_quarter"] as const;

  if (loading) return (
    <div className="p-6 text-gray-500">Loading...</div>
  );

  return (
    <div>
      <Header title="Remediation" description="Track and manage remediation tasks" />

      <div className="p-6">
        {tasks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border text-gray-500">No remediation tasks yet</div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {priorities.map(p => (
              <div key={p} className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-3 capitalize">{p.replace("_", " ")}</h3>
                <div className="space-y-2">
                  {tasks.filter((t: any) => t.priority === p).map((t: any) => (
                    <div key={t.id} className="border border-gray-100 rounded-lg p-3 text-sm">
                      <div className="font-medium text-gray-900">{t.title}</div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                        <SeverityPill severity={t.findings?.severity || "informational"} />
                        {t.due_date && <span>Due: {new Date(t.due_date).toLocaleDateString()}</span>}
                      </div>
                      <span className={`inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium ${
                        t.status === "in_progress" ? "bg-blue-50 text-blue-700" : t.status === "closed" || t.status === "mitigated" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                      }`}>{t.status.replace("_", " ")}</span>
                    </div>
                  ))}
                  {tasks.filter((t: any) => t.priority === p).length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-4">No tasks</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
