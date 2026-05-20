"use client";

import Header from "@/components/layout/header";
import ComplianceBadge from "@/components/compliance/compliance-badge";
import { getFrameworkSummary } from "@/lib/compliance";

const demoChecks = {
  DPDP: [
    { check: "Personal Data Inventory", status: "partial" as const, notes: "Patient records identified but no formal data inventory" },
    { check: "Consent Mechanism", status: "partial" as const, notes: "Verbal consent only, no written form" },
    { check: "Data Retention Policy", status: "non_compliant" as const, notes: "No retention schedule" },
    { check: "Access Control", status: "non_compliant" as const, notes: "No MFA, shared accounts" },
    { check: "Breach Notification", status: "non_compliant" as const, notes: "No incident response plan" },
    { check: "Data Principal Rights", status: "partial" as const, notes: "No formal request process" },
  ],
  IT_ACT: [
    { check: "Reasonable Security Practices", status: "non_compliant" as const, notes: "Missing MFA, weak passwords" },
    { check: "Data Protection Measures", status: "partial" as const, notes: "HTTPS but expired cert" },
    { check: "Incident Response Capability", status: "non_compliant" as const, notes: "No IR plan" },
  ],
};

export default function CompliancePage() {
  return (
    <div>
      <Header title="Compliance" description="DPDP Act 2023 and IT Act 2000 mapping" />

      <div className="p-6 space-y-6">
        {Object.entries(demoChecks).map(([framework, checks]) => {
          const summary = getFrameworkSummary(framework);
          return (
            <div key={framework} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200" style={{ backgroundColor: summary.color + "08" }}>
                <h2 className="font-semibold text-gray-900">{summary.label}</h2>
                <p className="text-xs text-gray-500">{summary.description}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {["Check", "Status", "Notes"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 font-medium text-gray-600">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {checks.map((c, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="px-4 py-3 font-medium text-gray-900">{c.check}</td>
                      <td className="px-4 py-3"><ComplianceBadge status={c.status} /></td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{c.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
              </div>
          );
        })}
      </div>
    </div>
  );
}
