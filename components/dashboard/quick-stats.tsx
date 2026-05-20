"use client";

import { cn } from "@/lib/utils";

interface QuickStatsProps {
  items: Array<{
    label: string;
    value: string | number;
    color?: string;
  }>;
}

export default function QuickStats({ items }: QuickStatsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="text-xs text-gray-500 mb-1">{item.label}</div>
          <div
            className={cn(
              "text-2xl font-bold",
              item.color || "text-gray-900"
            )}
          >
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}
