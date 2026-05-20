import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function formatScore(score: number | null): string {
  if (score === null || score === undefined) return "--";
  return Math.round(score).toString();
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getSeverityColor(severity: string): string {
  const colors: Record<string, string> = {
    critical: "bg-red-100 text-red-800 border-red-200",
    high: "bg-orange-100 text-orange-800 border-orange-200",
    medium: "bg-amber-100 text-amber-800 border-amber-200",
    low: "bg-yellow-100 text-yellow-800 border-yellow-200",
    informational: "bg-blue-100 text-blue-800 border-blue-200",
  };
  return colors[severity] || "bg-gray-100 text-gray-800 border-gray-200";
}

export function getPostureColor(posture: string): string {
  const colors: Record<string, string> = {
    red: "bg-red-600 text-white",
    amber: "bg-amber-500 text-white",
    green: "bg-emerald-600 text-white",
  };
  return colors[posture] || "bg-gray-400 text-white";
}

export function getPostureLabel(posture: string): string {
  const labels: Record<string, string> = {
    red: "At Risk — Action Required",
    amber: "Moderate — Needs Attention",
    green: "Good — Controls in Place",
  };
  return labels[posture] || "Not Assessed";
}
