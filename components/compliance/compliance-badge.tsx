"use client";

import type { ComplianceCheck } from "@/types/database";

export default function ComplianceBadge({
  status,
}: {
  status: string;
}) {
  const colors: Record<string, string> = {
    compliant: "bg-emerald-100 text-emerald-800 border-emerald-200",
    partial: "bg-amber-100 text-amber-800 border-amber-200",
    non_compliant: "bg-red-100 text-red-800 border-red-200",
    not_assessed: "bg-gray-100 text-gray-500 border-gray-200",
  };

  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-bold border ${
        colors[status] || "bg-gray-100 text-gray-500 border-gray-200"
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}
