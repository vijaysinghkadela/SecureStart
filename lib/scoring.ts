// ============================================================================
// SecureStart — Risk Scoring Engine
// Manglam Technical Agency | UDYAM-RJ-15-0094091
// ============================================================================

export interface ScoringFactors {
  exposure: number;
  likelihood: number;
  impact: number;
  control: number;
  recovery: number;
  compliance: number;
}

export interface ScoreResult {
  score: number;
  severity: RiskSeverity;
  factors: ScoringFactors;
}

export type RiskSeverity = "critical" | "high" | "medium" | "low" | "informational";
export type RiskPosture = "red" | "amber" | "green";

export const WEIGHTS = {
  exposure: 0.25,
  impact: 0.25,
  likelihood: 0.20,
  control: 0.15,
  recovery: 0.10,
  compliance: 0.05,
} as const;

export function calculateFindingScore(factors: ScoringFactors): ScoreResult {
  const score =
    factors.exposure * WEIGHTS.exposure +
    factors.impact * WEIGHTS.impact +
    factors.likelihood * WEIGHTS.likelihood +
    factors.control * WEIGHTS.control +
    factors.recovery * WEIGHTS.recovery +
    factors.compliance * WEIGHTS.compliance;

  const roundedScore = Math.round(score * 10) / 10;

  return {
    score: roundedScore,
    severity: getSeverity(roundedScore),
    factors,
  };
}

export function getSeverity(score: number): RiskSeverity {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 40) return "medium";
  if (score >= 20) return "low";
  return "informational";
}

export function getOverallPosture(
  findings: Array<{ score: number | null }>
): { averageScore: number; posture: RiskPosture } {
  if (!findings || findings.length === 0) {
    return { averageScore: 0, posture: "green" };
  }

  const validScores = findings
    .map((f) => f.score)
    .filter((s): s is number => s !== null);

  if (validScores.length === 0) {
    return { averageScore: 0, posture: "green" };
  }

  const avg =
    Math.round(
      (validScores.reduce((a, b) => a + b, 0) / validScores.length) * 10
    ) / 10;

  return {
    averageScore: avg,
    posture: avg > 55 ? "red" : avg > 25 ? "amber" : "green",
  };
}

export function getPostureColor(posture: RiskPosture): string {
  return posture === "red" ? "#DC2626" : posture === "amber" ? "#F59E0B" : "#059669";
}

export function getSeverityColor(severity: RiskSeverity): string {
  const map: Record<RiskSeverity, string> = {
    critical: "#DC2626",
    high: "#EA580C",
    medium: "#F59E0B",
    low: "#EAB308",
    informational: "#3B82F6",
  };
  return map[severity];
}

export function generateBreakdown(factors: ScoringFactors): string {
  const items = Object.entries(WEIGHTS).map(([key, weight]) => {
    const value = factors[key as keyof ScoringFactors];
    const contribution = Math.round(value * weight * 10) / 10;
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    return `  ${label}: ${value}/10 × ${weight * 100}% = ${contribution}`;
  });
  return items.join("\n");
}
