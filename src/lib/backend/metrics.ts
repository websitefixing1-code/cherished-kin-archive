// Pure helpers for summarising backend monitor results.
export interface MetricRow { target: string; ok: boolean; duration_ms: number; created_at: string }
export interface TargetSummary { target: string; checks: number; uptime: number; p50: number; p95: number; lastOk: boolean }

export function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const s = [...values].sort((a, b) => a - b);
  const i = Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1));
  return s[i] ?? 0;
}

export function summarizeMetrics(rows: MetricRow[]): TargetSummary[] {
  const by = new Map<string, MetricRow[]>();
  for (const r of rows) by.set(r.target, [...(by.get(r.target) ?? []), r]);
  return [...by.entries()].map(([target, list]) => {
    const sorted = [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));
    const ms = list.map((r) => r.duration_ms);
    return {
      target, checks: list.length,
      uptime: Math.round((list.filter((r) => r.ok).length / list.length) * 1000) / 10,
      p50: percentile(ms, 50), p95: percentile(ms, 95), lastOk: sorted[0]?.ok ?? false,
    };
  }).sort((a, b) => a.target.localeCompare(b.target));
}
