"use client";

import { cn, getPostureColor, getPostureLabel } from "@/lib/utils";

interface PostureBadgeProps {
  posture: "red" | "amber" | "green";
  score: number | null;
  size?: "sm" | "lg";
}

export default function PostureBadge({
  posture,
  score,
  size = "lg",
}: PostureBadgeProps) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={cn(
          "rounded-full flex items-center justify-center font-bold text-white",
          getPostureColor(posture),
          size === "lg" ? "w-24 h-24 text-3xl" : "w-14 h-14 text-xl"
        )}
      >
        {(score ?? 0).toFixed(0)}
      </div>
      <span
        className={cn(
          "mt-2 font-semibold",
          size === "lg" ? "text-base" : "text-xs",
          posture === "red"
            ? "text-red-600"
            : posture === "amber"
              ? "text-amber-600"
              : "text-emerald-600"
        )}
      >
        {getPostureLabel(posture)}
      </span>
    </div>
  );
}
