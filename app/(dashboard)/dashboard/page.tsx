"use client";

import { useEffect, useState } from "react";
import Header from "@/components/layout/header";
import PostureBadge from "@/components/dashboard/posture-badge";
import ScoreChart from "@/components/dashboard/score-chart";
import QuickStats from "@/components/dashboard/quick-stats";
import RecentFindings from "@/components/dashboard/recent-findings";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/findings").then(r => r.ok ? r.json() : Promise.reject("Failed to load findings")),
      fetch("/api/assessments").then(r => r.ok ? r.json() : Promise.reject("Failed to load assessments")),
    ]).then(([findings, assessments]) => {
      const latest = assessments?.[0];
      setStats({
        findings,
        assessments,
        latest,
        criticalCount: findings.filter((f: any) => f.severity === "critical").length,
        highCount: findings.filter((f: any) => f.severity === "high").length,
        mediumCount: findings.filter((f: any) => f.severity === "medium").length,
        openTasks: findings.filter((f: any) => f.status === "open").length,
      });
      setLoading(false);
    }).catch((err) => {
      setError(err?.message || "Failed to load dashboard data");
      setLoading(false);
    });
  }, []);

  const chartData = [
    { name: "Access Control", score: stats?.latest?.overall_score ?? 50 },
    { name: "Data Protection", score: stats?.latest?.overall_score ? Math.max(0, stats.latest.overall_score - 10) : 50 },
    { name: "Web Security", score: stats?.latest?.overall_score ?? 50 },
    { name: "Device Security", score: stats?.latest?.overall_score ? Math.max(0, stats.latest.overall_score - 20) : 50 },
    { name: "Recovery", score: stats?.latest?.overall_score ? Math.max(0, stats.latest.overall_score - 15) : 50 },
    { name: "Compliance", score: stats?.latest?.overall_score ?? 50 },
  ];

  if (loading) return (
    <div>
      <Header title="Dashboard" description="Loading security posture..." />
      <div className="p-6 text-gray-500">Loading...</div>
    </div>
  );

  if (error) return (
    <div>
      <Header title="Dashboard" description="Error loading data" />
      <div className="p-6">
        <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
          {error}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <Header
        title="Dashboard"
        description={stats?.latest ? `${stats.latest.title} — Security Posture Overview` : "No assessments yet"}
      />

      <div className="p-6 space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <PostureBadge
              posture={stats?.latest?.overall_posture || "green"}
              score={stats?.latest?.overall_score || 0}
              size="lg"
            />
            <div className="flex-1 w-full">
              <div className="text-sm text-gray-500 mb-2">Risk Score by Category</div>
              <ScoreChart data={chartData} />
            </div>
          </div>
        </div>

        <QuickStats items={[
          { label: "Critical Issues", value: stats.criticalCount, color: "text-red-600" },
          { label: "High Issues", value: stats.highCount, color: "text-orange-600" },
          { label: "Medium Issues", value: stats.mediumCount, color: "text-amber-600" },
          { label: "Open Tasks", value: stats.openTasks, color: "text-gray-900" },
        ]} />

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-900">Recent Findings</h2>
            <a href="/findings" className="text-xs text-mta-red hover:underline font-medium">View all</a>
          </div>
          <RecentFindings findings={stats.findings?.slice(0, 5) || []} />
        </div>
      </div>
    </div>
  );
}
