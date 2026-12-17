import rules from "./risk-rules.json";

export const severityPoints: Record<string, number> = rules.severity_points;

export function staticScore(counts: Partial<Record<string, number>>, hasInput: boolean) {
  if (!hasInput) return null;
  const deductions = Object.entries(counts).reduce(
    (total, [severity, count]) => total + severityPoints[severity] * (count ?? 0), 0,
  );
  return Math.max(0, 100 - deductions);
}

export function scoreFindings(findings: { severity: string }[], hasInput: boolean) {
  const counts: Record<string, number> = {};
  for (const { severity } of findings) counts[severity] = (counts[severity] ?? 0) + 1;
  return staticScore(counts, hasInput);
}
