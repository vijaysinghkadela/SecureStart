"use client";

export default function SeverityPill({
  severity,
}: {
  severity: string;
}) {
  const colors: Record<string, string> = {
    critical: "bg-red-100 text-red-800 border-red-200",
    high: "bg-orange-100 text-orange-800 border-orange-200",
    medium: "bg-amber-100 text-amber-800 border-amber-200",
    low: "bg-yellow-100 text-yellow-800 border-yellow-200",
    informational: "bg-blue-100 text-blue-800 border-blue-200",
  };

  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-bold border ${
        colors[severity] || "bg-gray-100 text-gray-800 border-gray-200"
      }`}
    >
      {severity}
    </span>
  );
}
