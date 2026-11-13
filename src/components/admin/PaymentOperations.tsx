import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, Loader2, RefreshCw, Play, Download } from "lucide-react";
import { toast } from "sonner";
import { REASON_TEXT, type HealthReason } from "@/lib/paymentHealthRules";

const db = supabase as any;
interface Health { id: string; method: string; check_name: string; ok: boolean; package_name: string | null; product_category: string | null; reason: string | null; error_message: string | null; checked_at: string; details: unknown }
interface Incident { id: string; kind: string; ref: string; method: string | null; package_name: string | null; reason: string | null; error_message: string | null; status: string; attempts: number; next_retry_at: string | null; last_seen_at: string; verified: boolean | null; actions: { at: string; action: string }[] }
const time = (s: string | null) => s ? new Date(s).toLocaleString() : "—";
const reasonText = (s: string | null) => s ? REASON_TEXT[s as HealthReason] ?? s.replaceAll("_", " ") : "—";

async function invoke(name: string, body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    const response = error.context;
    const payload = response instanceof Response ? await response.clone().json().catch(() => null) : null;
    throw new Error(payload?.error ?? "Check could not finish. Please try again.");
  }
  if (data?.success === false) throw new Error(data.error ?? "Check failed");
  return data;
}

export function PaymentIncidentBanner({ onOpen }: { onOpen: () => void }) {
  const { data } = useQuery({ queryKey: ["payment-alert-count"], queryFn: async () => {
    const { count, error } = await db.from("payment_incidents").select("id", { head: true, count: "exact" }).in("status", ["open", "escalated"]);
    if (error) throw error;
    return count as number;
  }, refetchInterval: 30000 });
  if (!data) return null;
  return <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 border border-destructive/40 bg-destructive/10 p-3 text-sm">
    <AlertTriangle className="h-5 w-5 text-destructive" /><span className="flex-1">{data} payment incident{data === 1 ? "" : "s"} need attention.</span>
    <Button variant="outline" size="sm" onClick={onOpen}>Incidents & Alerts <Badge variant="destructive" className="ml-2">{data}</Badge></Button>
  </div>;
}

export function PaymentOperations({ defaultTab = "tests" }: { defaultTab?: string }) {
  const [tab, setTab] = useState(defaultTab);
  const [action, setAction] = useState("all");
  const [pack, setPack] = useState("all");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ total?: number; failed?: number; results?: Health[] } | null>(null);
  const [method, setMethod] = useState("all");
  const [failuresOnly, setFailuresOnly] = useState(false);
  const history = useQuery({ queryKey: ["payment-health-log"], queryFn: async () => {
    const { data, error } = await db.from("payment_health_checks").select("*").order("checked_at", { ascending: false }).limit(500);
    if (error) throw error;
    return data as Health[];
  }, refetchInterval: 30000 });
  const incidents = useQuery({ queryKey: ["payment-incidents"], queryFn: async () => {
    const { data, error } = await db.from("payment_incidents").select("*").order("last_seen_at", { ascending: false }).limit(200);
    if (error) throw error;
    return data as Incident[];
  }, refetchInterval: 30000 });
  const packs = useQuery({ queryKey: ["payment-test-packs"], queryFn: async () => {
    const { data, error } = await db.from("game_product_prices").select("game,package_name").in("game", ["freefire", "mobile_legends"]).eq("is_active", true).order("display_order");
    if (error) throw error;
    return data as { game: string; package_name: string }[];
  }});
  const states = useQuery({ queryKey: ["payment-operations-state"], queryFn: async () => {
    const { data, error } = await db.from("payment_method_status").select("*");
    if (error) throw error;
    return data as { method: string; enabled: boolean; reason: string | null }[];
  }, refetchInterval: 15000 });
  const refresh = async () => { await Promise.all([history.refetch(), incidents.refetch(), states.refetch()]); };
  const run = async (healer = false, qr = false) => {
    if (qr && !window.confirm("Generate test QR requests for the selected packs? No payment will be made, but Ez2Topup may apply request fees.")) return;
    setBusy(true);
    try {
      const selected = packs.data?.find(p => `${p.game}:${p.package_name}` === pack);
      const payload = healer ? { action: "heal" } : {
        action: qr ? "packages" : action, ...(selected ? { package_name: selected.package_name, game: selected.game } : {}), qr_per_pack: qr,
      };
      const data = await invoke(healer ? "payment-healer" : "payment-health", payload);
      if (qr) {
        let next = data.next_offset;
        while (next != null && !data.skipped) {
          const batch = await invoke("payment-health", { ...payload, offset: next });
          if (batch.skipped) throw new Error("Recovery check is running. Completed results are saved; retry remaining packs shortly.");
          data.results = [...(data.results ?? []), ...(batch.results ?? [])];
          data.total = (data.total ?? 0) + (batch.total ?? 0);
          data.failed = (data.failed ?? 0) + (batch.failed ?? 0);
          next = batch.next_offset;
        }
      }
      setResult(data);
      toast.success(data.skipped ? "A recovery check is already running." : "Check finished. Results saved.");
      await refresh();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Check failed"); }
    finally { setBusy(false); }
  };
  const resolve = async (id: string) => {
    if (!window.confirm("Close this alert after reviewing it? This does not change, charge or deliver the order.")) return;
    const { error } = await db.from("payment_incidents").update({ status: "resolved", resolved_at: new Date().toISOString(), next_retry_at: null }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Alert closed; order unchanged."); await refresh(); }
  };
  const rows = (history.data ?? []).filter(r => (method === "all" || r.method === method) && (!failuresOnly || !r.ok));
  const exportRows = () => {
    const quote = (v: unknown) => '"' + String(v ?? "").replaceAll('"', '""') + '"';
    const csv = [["Time", "Method", "Game", "Pack", "Check", "Result", "Reason", "Error"], ...rows.map(r => [r.checked_at, r.method, r.product_category, r.package_name, r.check_name, r.ok ? "PASS" : "FAIL", r.reason, r.error_message])].map(r => r.map(quote).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "baba-payment-health.csv"; a.click(); URL.revokeObjectURL(url);
  };
  const healthTable = (data: Health[]) => <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b text-muted-foreground">{["Time / Check", "Method / Pack", "Result", "Reason / Error"].map(t => <th className="p-3" key={t}>{t}</th>)}</tr></thead><tbody>{data.map((r, i) => <tr key={r.id ?? i} className="border-b"><td className="p-3 align-top">{time(r.checked_at)}<div>{r.check_name}</div></td><td className="p-3 align-top">{r.method}<div className="text-muted-foreground">{r.product_category} · {r.package_name ?? "All"}</div></td><td className="p-3 align-top"><Badge variant={r.ok ? "secondary" : "destructive"}>{r.ok ? "Pass" : "Failed"}</Badge></td><td className="max-w-md p-3 align-top break-words">{reasonText(r.reason)}{r.error_message && <p className="mt-1 text-muted-foreground">{r.error_message}</p>}<details className="mt-2"><summary>Details</summary><pre className="whitespace-pre-wrap break-all text-xs">{JSON.stringify(r.details, null, 2)}</pre></details></td></tr>)}</tbody></table>{!data.length && <p className="py-8 text-center text-muted-foreground">No checks recorded.</p>}</div>;
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Payment monitoring</h2><Button variant="outline" size="icon" title="Refresh payment monitoring" aria-label="Refresh payment monitoring" onClick={refresh}><RefreshCw className="h-4 w-4" /></Button></div>
    <div className="flex flex-wrap gap-3">{states.data?.map(s => <Badge key={s.method} variant={s.enabled ? "secondary" : "destructive"}>{s.method === "qr_pay" ? "QR Pay" : "Wallet Pay"}: {s.enabled ? "Available" : "Paused"}{s.reason ? ` · ${reasonText(s.reason)}` : ""}</Badge>)}</div>
    {(history.error || incidents.error || states.error) && <p role="alert" className="text-destructive">Could not load monitoring records. Refresh or sign in again.</p>}
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList className="flex h-auto flex-wrap justify-start"><TabsTrigger value="tests">Payment Tests</TabsTrigger><TabsTrigger value="health">Payment Health Log</TabsTrigger><TabsTrigger value="incidents">Incidents & Alerts</TabsTrigger></TabsList>
      <TabsContent value="tests" className="space-y-4 pt-4">
        <div className="flex flex-wrap gap-3"><Select value={action} onValueChange={setAction}><SelectTrigger className="w-56"><SelectValue /></SelectTrigger><SelectContent>{[["all", "All checks"], ["gateway", "Ez2Topup QR generation"], ["ug", "UG connection & balance"], ["wallet", "Wallet dry runs"], ["packages", "Product mapping"]].map(([v,l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select>
        <Select value={pack} onValueChange={setPack}><SelectTrigger className="w-72 max-w-full"><SelectValue placeholder="All packs" /></SelectTrigger><SelectContent><SelectItem value="all">All packs</SelectItem>{packs.data?.map(p => <SelectItem key={`${p.game}:${p.package_name}`} value={`${p.game}:${p.package_name}`}>{p.game === "freefire" ? "FF" : "ML"} · {p.package_name}</SelectItem>)}</SelectContent></Select>
        <Button disabled={busy} onClick={() => run()}>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}Run checks</Button>
        <Button variant="outline" disabled={busy} onClick={() => run(false, true)}>Generate per-pack test QRs</Button><Button variant="outline" disabled={busy} onClick={() => run(true)}>Run recovery check</Button></div>
        <p className="text-sm text-muted-foreground">Wallet tests are rolled back. A generated test QR is not a successful payment or a delivered top-up.</p>
        {result && <p>{result.total ?? "Recovery"} checks · {result.failed ?? 0} failures</p>}{result?.results && healthTable(result.results)}
      </TabsContent>
      <TabsContent value="health" className="space-y-4 pt-4"><div className="flex flex-wrap gap-3"><Select value={method} onValueChange={setMethod}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent>{["all","qr_pay","wallet_pay","ug","pack","self_heal","orders"].map(m => <SelectItem value={m} key={m}>{m === "all" ? "All methods" : m}</SelectItem>)}</SelectContent></Select><Button variant={failuresOnly ? "default" : "outline"} onClick={() => setFailuresOnly(!failuresOnly)}>Failures only</Button><Button variant="outline" onClick={exportRows}><Download className="mr-2 h-4 w-4" />Export CSV</Button></div>{healthTable(rows)}</TabsContent>
      <TabsContent value="incidents" className="space-y-4 pt-4">{incidents.data?.map(i => <article key={i.id} className="border-b pb-4"><div className="flex flex-wrap items-center gap-2"><Badge variant={i.status === "escalated" ? "destructive" : "secondary"}>{i.status}</Badge><h3 className="font-semibold">{i.method ?? i.kind} · {i.ref}</h3><span className="text-sm text-muted-foreground">{time(i.last_seen_at)}</span></div><p className="mt-2">{i.package_name} {reasonText(i.reason)}</p><p className="break-words text-sm text-muted-foreground">{i.error_message}</p><p className="mt-2 text-sm">Attempts: {i.attempts} · Next check: {time(i.next_retry_at)} · Recovery verified: {i.verified === true ? "Yes" : "No"}</p><details className="mt-2 text-sm"><summary>Recovery history</summary>{i.actions?.map((a,n) => <p key={n}>{time(a.at)} · {a.action}</p>)}</details>{["open","escalated"].includes(i.status) && <Button className="mt-3" variant="outline" size="sm" onClick={() => resolve(i.id)}>Close reviewed alert</Button>}</article>)}{!incidents.data?.length && <p className="py-8 text-center text-muted-foreground">No incidents recorded.</p>}</TabsContent>
    </Tabs>
  </section>;
}