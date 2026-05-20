"use client";

import type { Finding } from "@/types/database";
import { getSeverityColor, formatDate } from "@/lib/utils";

interface RecentFindingsProps {
  findings: Finding[];
}

export default function RecentFindings({ findings }: RecentFindingsProps) {
  if (findings.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        No findings yet. Run an assessment to see results.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {findings.map((f) => (
        <div
          key={f.id}
          className="flex items-start gap-3 bg-white rounded-lg border border-gray-200 p-3"
        >
          <span
            className={`inline-block px-2 py-0.5 rounded text-xs font-bold border ${getSeverityColor(f.severity)}`}
          >
            {f.severity}
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">
              {f.title}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">
              {f.category} &middot; {formatDate(f.created_at)}
            </div>
          </div>
          <span className="text-sm font-bold text-gray-700 shrink-0">
            {f.score?.toFixed(0) || "--"}
          </span>
        </div>
      ))}
    </div>
  );
}
