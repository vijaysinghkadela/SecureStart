"use client";

import Header from "@/components/layout/header";

const demoPlaybooks = [
  { title: "Enable Multi-Factor Authentication", category: "Access Control", effort: "2-4 hours", tools: "Email provider admin, Cloud service admin" },
  { title: "Set Up Automated Backups", category: "Recovery", effort: "4-8 hours", tools: "Backup software, Cloud storage" },
  { title: "Create Incident Response Plan", category: "Incident Response", effort: "3-6 hours", tools: "Document template" },
  { title: "Review User Access Rights", category: "Access Control", effort: "2-3 hours", tools: "Admin access to each system" },
];

export default function TemplatesPage() {
  return (
    <div>
      <Header title="Templates" description="Assessment templates and remediation playbooks" />

      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Assessment Templates</h2>
          <div className="grid md:grid-cols-3 gap-3">
            {[
              { name: "Clinic Security Baseline", industry: "Healthcare", checks: 12 },
              { name: "Coaching Institute Audit", industry: "Education", checks: 10 },
              { name: "Small Business Essentials", industry: "General", checks: 14 },
            ].map((t) => (
              <div key={t.name} className="bg-white rounded-xl border border-gray-200 p-4 hover:border-mta-red/30 transition-colors">
                <div className="text-xs text-gray-500 mb-1">{t.industry}</div>
                <div className="font-semibold text-gray-900">{t.name}</div>
                <div className="text-xs text-gray-500 mt-1">{t.checks} checks</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Remediation Playbooks</h2>
          <div className="space-y-2">
            {demoPlaybooks.map((p) => (
              <div key={p.title} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="font-medium text-gray-900 text-sm">{p.title}</div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                  <span>{p.category}</span>
                  <span>&middot;</span>
                  <span>{p.effort}</span>
                  <span>&middot;</span>
                  <span>{p.tools}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
