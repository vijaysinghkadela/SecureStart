"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PostureBadge from "@/components/dashboard/posture-badge";
import SeverityPill from "@/components/findings/severity-pill";
import ScoreChart from "@/components/dashboard/score-chart";

export default function AssessmentDetailPage() {
  const params = useParams();
  const [assessment, setAssessment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"findings" | "tasks" | "compliance" | "assets">("findings");

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/assessments/${params.id}`);
      if (res.ok) setAssessment(await res.json());
      setLoading(false);
    }
    load();
  }, [params.id]);

  if (loading) return <div className="p-8 text-gray-500">Loading...</div>;
  if (!assessment) return <div className="p-8 text-red-500">Assessment not found</div>;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{assessment.title}</h1>
          <p className="text-gray-600">{assessment.assessment_type} &middot; {new Date(assessment.created_at).toLocaleDateString()}</p>
        </div>
        <PostureBadge posture={assessment.overall_posture} score={assessment.overall_score} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScoreCard label="Critical" count={assessment.critical_count} color="text-red-600" />
        <ScoreCard label="High" count={assessment.high_count} color="text-orange-500" />
        <ScoreCard label="Medium" count={assessment.medium_count} color="text-yellow-500" />
        <ScoreCard label="Low" count={assessment.low_count} color="text-blue-500" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <p className="text-sm text-gray-500">Tasks</p>
          <p className="text-2xl font-bold">{assessment.task_count ?? 0}</p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-green-600">{assessment.completed_task_count ?? 0}</p>
        </div>
      </div>

      <div className="border-b">
        <nav className="flex gap-6">
          {(["findings", "tasks", "compliance", "assets"] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`pb-2 text-sm font-medium border-b-2 transition ${activeTab === tab ? "border-mta-red text-mta-red" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      <div>
        {activeTab === "findings" && (
          <div className="space-y-3">
            {assessment.findings?.length === 0 && <EmptyState message="No findings yet" />}
            {assessment.findings?.map((f: any) => (
              <div key={f.id} className="p-4 bg-white rounded-lg border flex items-center justify-between">
                <div>
                  <p className="font-medium">{f.title}</p>
                  <p className="text-sm text-gray-500">{f.category}</p>
                </div>
                <SeverityPill severity={f.severity} />
              </div>
            ))}
          </div>
        )}
        {activeTab === "tasks" && (
          <div className="space-y-3">
            {assessment.remediation_tasks?.length === 0 && <EmptyState message="No tasks yet" />}
            {assessment.remediation_tasks?.map((t: any) => (
              <div key={t.id} className="p-4 bg-white rounded-lg border flex items-center justify-between">
                <div>
                  <p className="font-medium">{t.title}</p>
                  <p className="text-sm text-gray-500">{t.status}</p>
                </div>
                <SeverityPill severity={t.severity} />
              </div>
            ))}
          </div>
        )}
        {activeTab === "compliance" && (
          <div className="space-y-3">
            {assessment.compliance_checks?.length === 0 && <EmptyState message="No compliance checks yet" />}
            {assessment.compliance_checks?.map((c: any) => (
              <div key={c.id} className="p-4 bg-white rounded-lg border flex items-center justify-between">
                <div>
                  <p className="font-medium">{c.requirement}</p>
                  <p className="text-sm text-gray-500">{c.standard}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${c.status === "pass" ? "bg-green-100 text-green-700" : c.status === "fail" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        )}
        {activeTab === "assets" && (
          <div className="space-y-3">
            {assessment.assets?.length === 0 && <EmptyState message="No assets scanned" />}
            {assessment.assets?.map((a: any) => (
              <div key={a.id} className="p-4 bg-white rounded-lg border flex items-center justify-between">
                <div>
                  <p className="font-medium">{a.name}</p>
                  <p className="text-sm text-gray-500">{a.asset_type}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${a.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{a.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreCard({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className="bg-white p-4 rounded-lg border">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{count ?? 0}</p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return <div className="text-center py-12 bg-white rounded-lg border text-gray-500">{message}</div>;
}
