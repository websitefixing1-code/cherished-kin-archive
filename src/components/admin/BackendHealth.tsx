import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { summarizeMetrics, type MetricRow } from "@/lib/backend/metrics";

type Insights = {
  tables?: { name: string; rows: number; dead_rows: number; seq_scan: number; idx_scan: number; bytes: number; index_candidate: boolean }[];
  unused_indexes?: { name: string; table: string; bytes: number }[];
  slow_queries?: { query: string; calls: number; mean_ms: number; total_ms: number }[];
  backlog?: Record<string, number>;
};
type ErrRow = { source: string; reason: string; occurrences: number; last_seen: string };
const mb = (b: number) => `${(b / 1048576).toFixed(1)} MB`;

export const BackendHealth = () => {
  const [metrics, setMetrics] = useState<MetricRow[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [errors, setErrors] = useState<ErrRow[]>([]);
  const [busy, setBusy] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;

  const load = useCallback(async () => {
    const since = new Date(Date.now() - 24 * 3600e3).toISOString();
    const [m, i, e] = await Promise.all([
      db.from("backend_metrics").select("target, ok, duration_ms, created_at").gte("created_at", since).limit(5000),
      db.rpc("backend_insights"),
      db.rpc("backend_error_summary"),
    ]);
    setMetrics(m.data ?? []); setInsights(i.data ?? null); setErrors(e.data ?? []);
    if (i.error) toast.error("Could not load database report");
  }, [db]);
  useEffect(() => { void load(); }, [load]);

  const runNow = async () => {
    setBusy(true);
    const { error } = await supabase.functions.invoke("backend-monitor", { body: { source: "manual" } });
    setBusy(false);
    if (error) toast.error("Check failed"); else { toast.success("Check complete"); void load(); }
  };
  const summary = summarizeMetrics(metrics);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">Checked automatically every 10 minutes. Read-only — nothing here changes orders or payments.</p>
        <Button size="sm" onClick={runNow} disabled={busy}>{busy ? "Checking…" : "Check now"}</Button>
      </div>
      {insights?.backlog && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.entries(insights.backlog).map(([k, v]) => (
            <Card key={k}><CardContent className="p-4">
              <div className="text-xs text-muted-foreground capitalize">{k.replaceAll("_", " ")}</div>
              <div className="text-xl font-semibold text-foreground">{k.endsWith("bytes") ? mb(v) : v}</div>
            </CardContent></Card>
          ))}
        </div>
      )}
      <Card><CardHeader><CardTitle className="text-base">Services (last 24 hours)</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="text-muted-foreground text-left"><tr><th>Service</th><th>Now</th><th>Uptime</th><th>Typical</th><th>Slowest 5%</th></tr></thead>
          <tbody>{summary.map((s) => <tr key={s.target} className="border-t border-border">
            <td className="py-1.5">{s.target}</td>
            <td><Badge variant={s.lastOk ? "secondary" : "destructive"}>{s.lastOk ? "OK" : "Down"}</Badge></td>
            <td>{s.uptime}%</td><td>{s.p50} ms</td><td>{s.p95} ms</td></tr>)}</tbody>
        </table>{summary.length === 0 && <p className="text-sm text-muted-foreground">No checks yet.</p>}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Repeated problems (7 days)</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="text-muted-foreground text-left"><tr><th>Where</th><th>Reason</th><th>Count</th><th>Last seen</th></tr></thead>
          <tbody>{errors.map((e, i) => <tr key={i} className="border-t border-border"><td className="py-1.5">{e.source}</td><td>{e.reason}</td><td>{e.occurrences}</td><td>{new Date(e.last_seen).toLocaleString()}</td></tr>)}</tbody>
        </table>{errors.length === 0 && <p className="text-sm text-muted-foreground">No repeated problems.</p>}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Slowest database queries</CardTitle></CardHeader>
        <CardContent className="space-y-2">{(insights?.slow_queries ?? []).map((q, i) => (
          <div key={i} className="text-xs border-t border-border pt-2"><code className="break-all text-foreground">{q.query}</code>
            <div className="text-muted-foreground">{q.calls} calls · avg {q.mean_ms} ms · total {Math.round(q.total_ms / 1000)} s</div></div>))}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Tables</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="text-muted-foreground text-left"><tr><th>Table</th><th>Rows</th><th>Size</th><th>Full scans</th><th>Index scans</th><th></th></tr></thead>
          <tbody>{(insights?.tables ?? []).map((t) => <tr key={t.name} className="border-t border-border"><td className="py-1.5">{t.name}</td><td>{t.rows}</td><td>{mb(t.bytes)}</td><td>{t.seq_scan}</td><td>{t.idx_scan}</td>
            <td>{t.index_candidate && <Badge variant="outline">May need index</Badge>}</td></tr>)}</tbody>
        </table></CardContent></Card>
    </div>
  );
};
