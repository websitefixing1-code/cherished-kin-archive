import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, RefreshCw, Wallet, Activity, Search, AlertTriangle, ShieldCheck, Eye, EyeOff, Key, Lock, CheckCircle2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { saveApiSecrets } from "@/lib/apiSecretsClient";
import {
  callUG, money, ugDb,
  type PricingMode, type UGAdminProduct, type UGOrder, type UGSettings, type UGStatus,
} from "@/lib/ugMlbbApi";
import { paidOf } from "@/lib/ugMlbbApi";
import { UGCoupons } from "./UGCoupons";
import { UGStoreOrders } from "./UGStoreOrders";
import { MLPricingEditor } from "./MLPricingEditor";
import { MlbbModeToggle } from "./MlbbModeToggle";

const statusVariant = (s: UGStatus): "default" | "secondary" | "destructive" | "outline" =>
  s === "completed" ? "default" : s === "failed" ? "destructive" : s === "refunded" || s === "cancelled" ? "outline" : "secondary";

export const UGMlbbDashboard = () => {
  const [orders, setOrders] = useState<UGOrder[]>([]);
  const [products, setProducts] = useState<UGAdminProduct[]>([]);
  const [settings, setSettings] = useState<UGSettings | null>(null);
  const [balance, setBalance] = useState<{ amount?: number; currency?: string; error?: string } | null>(null);
  const [health, setHealth] = useState<{ products_ok: boolean; auth_ok: boolean; orders_ok?: boolean; blocker?: { code: string; message: string } | null; auth_error: { message?: string } | null; latency_ms: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [o, p, s] = await Promise.all([
      ugDb.from("ug_mlbb_orders").select("*").order("created_at", { ascending: false }).limit(1000),
      ugDb.from("ug_admin_products").select("*").order("diamonds"),
      ugDb.from("ug_pricing_settings").select("*").eq("id", 1).single(),
    ]);
    if (o.error || p.error) toast.error((o.error ?? p.error).message);
    setOrders(o.data ?? []); setProducts(p.data ?? []); setSettings(s.data ?? null);
  }, []);

  const loadRemote = useCallback(async () => {
    const [b, h] = await Promise.allSettled([callUG("balance"), callUG("health")]);
    if (b.status === "fulfilled") setBalance(b.value.success ? b.value.balance : { error: b.value.error?.message ?? "Unavailable" });
    else setBalance({ error: b.reason?.message });
    if (h.status === "fulfilled") setHealth(h.value);
  }, []);

  useEffect(() => { Promise.all([load(), loadRemote()]).finally(() => setLoading(false)); }, [load, loadRemote]);

  const run = async (key: string, fn: () => Promise<unknown>, ok?: string) => {
    setBusy(key);
    try { await fn(); if (ok) toast.success(ok); await load(); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); } finally { setBusy(null); }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Mobile Legends · UG TopUps</h2>
          <p className="text-sm text-muted-foreground">Products, pricing, orders and profit</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={!!busy} onClick={() => run("pending", () => callUG("refresh-pending"), "Pending orders checked")}>
            {busy === "pending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Activity className="h-4 w-4" />}<span className="ml-2">Check pending</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => { void load(); void loadRemote(); }}><RefreshCw className="h-4 w-4 mr-2" />Refresh</Button>
        </div>
      </div>

      <MlbbModeToggle />

      <Tabs defaultValue="store">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="store">Store orders</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="orders">Old UG orders</TabsTrigger>
          <TabsTrigger value="coupons">Coupons</TabsTrigger>
          <TabsTrigger value="profit">Profit</TabsTrigger>
          <TabsTrigger value="api">API Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="store"><UGStoreOrders /></TabsContent>
        <TabsContent value="pricing"><MLPricingEditor /></TabsContent>
        <TabsContent value="overview"><Overview orders={orders} balance={balance} health={health} /></TabsContent>
        <TabsContent value="orders"><Orders orders={orders} run={run} busy={busy} /></TabsContent>
        <TabsContent value="coupons"><UGCoupons products={products} /></TabsContent>
        <TabsContent value="profit"><Profit orders={orders} /></TabsContent>
        <TabsContent value="api"><ApiSettings balance={balance} health={health} onTested={loadRemote} /></TabsContent>
      </Tabs>
    </div>
  );
};

const Stat = ({ label, value, tone }: { label: string; value: string | number; tone?: string }) => (
  <Card><CardContent className="pt-4"><p className={`text-2xl font-bold ${tone ?? "text-foreground"}`}>{value}</p><p className="text-xs text-muted-foreground">{label}</p></CardContent></Card>
);

function Overview({ orders, balance, health }: { orders: UGOrder[]; balance: { amount?: number; currency?: string; error?: string } | null; health: { products_ok: boolean; auth_ok: boolean; orders_ok?: boolean; blocker?: { code: string; message: string } | null; auth_error: { message?: string } | null; latency_ms: number } | null }) {
  const today = new Date().toDateString();
  const c = (s: UGStatus) => orders.filter((o) => o.status === s).length;
  const done = orders.filter((o) => o.status === "completed");
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card><CardContent className="pt-4 flex items-center gap-3">
          <Wallet className="h-8 w-8 text-primary" />
          <div>
            <p className="text-xs text-muted-foreground">UG wallet balance</p>
            {balance?.error ? <p className="text-sm text-destructive">{balance.error}</p> : <p className="text-2xl font-bold">{money(balance?.amount, balance?.currency)}</p>}
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-4 space-y-1 text-sm">
          <div className="text-xs text-muted-foreground">Connection</div>
          <div className="flex items-center gap-1.5">Product list: <Badge variant={health?.products_ok ? "default" : "destructive"}>{health?.products_ok ? "OK" : "Down"}</Badge></div>
          <div className="flex items-center gap-1.5 flex-wrap">API keys: <Badge variant={health?.auth_ok ? "default" : "destructive"}>{health?.auth_ok ? "OK" : "Problem"}</Badge> {health?.auth_error?.message && <span className="text-destructive text-xs ml-1">{health.auth_error.message}</span>}</div>
          <div className="flex items-center gap-1.5">Can place orders: <Badge variant={health?.orders_ok ? "default" : "destructive"}>{health?.orders_ok ? "Yes" : "No"}</Badge></div>
          {health?.blocker && <div className="text-destructive text-xs">UG problem ({health.blocker.code}): {health.blocker.message}. Orders will fail and customers are refunded automatically until this is fixed.</div>}
          {health && <div className="text-xs text-muted-foreground">Response time {health.latency_ms} ms</div>}
        </CardContent></Card>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Total orders" value={orders.length} />
        <Stat label="Today" value={orders.filter((o) => new Date(o.created_at).toDateString() === today).length} />
        <Stat label="Completed" value={c("completed")} tone="text-primary" />
        <Stat label="Pending / processing" value={c("pending") + c("processing")} />
        <Stat label="Failed" value={c("failed")} tone="text-destructive" />
        <Stat label="Refunded" value={c("refunded")} />
        <Stat label="Total sales" value={money(done.reduce((a, o) => a + paidOf(o), 0))} />
        <Stat label="Provider cost" value={money(done.reduce((a, o) => a + Number(o.amount_charged ?? o.cost_price), 0))} />
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">Recent orders</CardTitle></CardHeader>
        <CardContent>
          <Table><TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Package</TableHead><TableHead>Player</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead>Time</TableHead></TableRow></TableHeader>
            <TableBody>{orders.slice(0, 10).map((o) => (
              <TableRow key={o.id}><TableCell className="font-mono text-xs">{o.order_number}</TableCell><TableCell>{o.product_name}</TableCell>
                <TableCell className="text-xs">{o.uid} ({o.zone_id}){o.player_name && <div className="text-muted-foreground">{o.player_name}</div>}</TableCell>
                <TableCell>{money(paidOf(o), o.currency)}</TableCell><TableCell><Badge variant={statusVariant(o.status)}>{o.status}</Badge></TableCell>
                <TableCell className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</TableCell></TableRow>
            ))}{orders.length === 0 && <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">No orders yet</TableCell></TableRow>}</TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}


const needsAttention = (o: UGOrder) =>
  !!o.paid_at && !o.manual_resolved && (["pending", "processing"].includes(o.status) && (!!o.error_code || Date.now() - new Date(o.created_at).getTime() > 15 * 60_000) || (o.status === "failed" && !o.customer_refunded));

type ManualAction = { id: string; admin_email: string | null; action: string; previous_status: string; new_status: string; reason: string; provider_reference: string | null; created_at: string };

function ManualResolve({ order, run, busy }: { order: UGOrder; run: (k: string, fn: () => Promise<unknown>, ok?: string) => Promise<void>; busy: string | null }) {
  const [reason, setReason] = useState(""); const [ref, setRef] = useState(""); const [confirm, setConfirm] = useState<"complete" | "refund" | null>(null);
  const [log, setLog] = useState<ManualAction[]>([]);
  const loadLog = useCallback(async () => {
    const { data } = await ugDb.from("ug_mlbb_manual_actions").select("*").eq("order_id", order.id).order("created_at", { ascending: false });
    setLog((data ?? []) as ManualAction[]);
  }, [order.id]);
  useEffect(() => { loadLog(); }, [loadLog, order.status]);
  const canResolve = !!order.paid_at && !["completed", "refunded", "cancelled"].includes(order.status);
  const act = (a: "complete" | "refund") => run("manual", async () => {
    const { error } = await ugDb.rpc("ug_admin_resolve_order", { p_order: order.id, p_action: a, p_reason: reason, p_provider_reference: ref || null });
    if (error) throw new Error(error.message);
    setReason(""); setRef(""); setConfirm(null); await loadLog();
  }, a === "complete" ? "Order marked as delivered" : "Order refunded to wallet credits");
  return (
    <div className="space-y-2 border-t border-border pt-3">
      <p className="font-medium text-sm flex items-center gap-1"><ShieldCheck className="h-4 w-4 text-primary" />Manual recovery</p>
      {canResolve ? <>
        <p className="text-xs text-muted-foreground">Use only after checking the UG TopUps dashboard. Once resolved by hand, automatic syncs can no longer change this order, so the customer is never charged or topped up twice.</p>
        <Textarea placeholder="Reason / note (required, e.g. verified delivered on UG dashboard)" value={reason} onChange={(e) => setReason(e.target.value)} />
        <Input placeholder="Proof / transaction reference (optional)" value={ref} onChange={(e) => setRef(e.target.value)} />
        {confirm ? (
          <div className="flex flex-wrap items-center gap-2 text-xs"><span>{confirm === "complete" ? "Confirm diamonds were delivered?" : "Confirm refund to customer wallet?"}</span>
            <Button size="sm" disabled={!!busy} onClick={() => act(confirm)}>{busy === "manual" && <Loader2 className="h-3 w-3 animate-spin mr-1" />}Yes, confirm</Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirm(null)}>Back</Button></div>
        ) : (
          <div className="flex gap-2">
            <Button size="sm" disabled={reason.trim().length < 5 || order.customer_refunded} onClick={() => setConfirm("complete")}>Mark as delivered</Button>
            <Button size="sm" variant="destructive" disabled={reason.trim().length < 5} onClick={() => setConfirm("refund")}>{order.customer_refunded ? "Close as refunded" : "Refund customer"}</Button>
          </div>
        )}
      </> : <p className="text-xs text-muted-foreground">{order.paid_at ? "This order is final." : "Not paid — nothing to recover."}</p>}
      {log.map((l) => (
        <div key={l.id} className="text-xs rounded border border-border p-2">
          <div className="text-muted-foreground">{new Date(l.created_at).toLocaleString()} · {l.admin_email ?? "admin"}</div>
          <div>{l.previous_status} → <strong>{l.new_status}</strong>{l.provider_reference && ` · ref ${l.provider_reference}`}</div>
          <div>{l.reason}</div>
        </div>
      ))}
    </div>
  );
}

function Orders({ orders, run, busy }: { orders: UGOrder[]; run: (k: string, fn: () => Promise<unknown>, ok?: string) => Promise<void>; busy: string | null }) {
  const [q, setQ] = useState(""); const [st, setSt] = useState("all"); const [from, setFrom] = useState(""); const [to, setTo] = useState("");
  const [open, setOpen] = useState<UGOrder | null>(null);
  const list = useMemo(() => orders.filter((o) => {
    if (st === "attention") { if (!needsAttention(o)) return false; } else if (st !== "all" && o.status !== st) return false;
    if (from && new Date(o.created_at) < new Date(from)) return false;
    if (to && new Date(o.created_at) > new Date(to + "T23:59:59")) return false;
    const s = q.trim().toLowerCase();
    return !s || [o.order_number, o.id, o.ug_order_id, o.uid, o.zone_id, o.reseller_reference, o.player_name, o.provider_reference, o.coupon_code, o.payment_order_id, o.payment_reference].some((v) => v?.toLowerCase().includes(s));
  }), [orders, q, st, from, to]);
  useEffect(() => { if (open) setOpen(orders.find((o) => o.id === open.id) ?? null); }, [orders]);

  const attention = orders.filter(needsAttention);
  return (
    <Card>
      <CardContent className="pt-4 space-y-3">
        {attention.length > 0 && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-foreground"><AlertTriangle className="h-4 w-4 text-destructive" />{attention.length} paid order(s) need attention — the API failed or the result is unclear.</span>
            <Button size="sm" variant="outline" onClick={() => setSt("attention")}>Show them</Button>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]"><Search className="h-4 w-4 absolute left-2 top-3 text-muted-foreground" /><Input className="pl-8" placeholder="Order, UG order, Player ID, Zone, player name…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Select value={st} onValueChange={setSt}><SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>{["all", "attention", "awaiting_payment", "pending", "processing", "completed", "failed", "refunded", "cancelled"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
          <Input type="date" className="w-40" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input type="date" className="w-40" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <div className="overflow-x-auto"><Table>
          <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>UG order</TableHead><TableHead>Package</TableHead><TableHead>Player</TableHead><TableHead>Price / Cost</TableHead><TableHead>Status</TableHead><TableHead>Error</TableHead><TableHead>Time</TableHead></TableRow></TableHeader>
          <TableBody>{list.map((o) => (
            <TableRow key={o.id} className="cursor-pointer" onClick={() => setOpen(o)}>
              <TableCell className="font-mono text-xs">{o.order_number}</TableCell><TableCell className="font-mono text-xs">{o.ug_order_id ?? "—"}</TableCell>
              <TableCell className="text-sm">{o.product_name}</TableCell>
              <TableCell className="text-xs">{o.uid} ({o.zone_id}){o.player_name && <div className="text-muted-foreground">{o.player_name}</div>}</TableCell>
              <TableCell className="text-xs">{money(paidOf(o), o.currency)}{o.coupon_code && <span className="text-primary"> ({o.coupon_code})</span>}<div className="text-muted-foreground">cost {money(o.cost_price, o.currency)} · {o.payment_method === "direct" ? "direct" : "wallet"}</div></TableCell>
              <TableCell><Badge variant={statusVariant(o.status)}>{o.status}</Badge>{o.customer_refunded && <div className="text-xs text-muted-foreground">credits refunded</div>}</TableCell>
              <TableCell className="max-w-[180px] truncate text-xs text-destructive">{o.error_message ?? "—"}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</TableCell>
            </TableRow>
          ))}{list.length === 0 && <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground">No matching orders</TableCell></TableRow>}</TableBody>
        </Table></div>
      </CardContent>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          {open && <>
            <DialogHeader><DialogTitle>Order {open.order_number}</DialogTitle><DialogDescription asChild><div className="pt-1"><Badge variant={statusVariant(open.status)}>{open.status}</Badge></div></DialogDescription></DialogHeader>
            <div className="text-sm space-y-1">
              {([["UG order", open.ug_order_id], ["Provider ref", open.provider_reference], ["Your reference", open.reseller_reference], ["Idempotency key", open.idempotency_key],
                ["Package", `${open.product_name} (${open.product_id})`], ["Player ID / Zone", `${open.uid} / ${open.zone_id}`], ["Player name", open.player_name],
                ["Selling price", money(open.sell_price, open.currency)], ["Coupon", open.coupon_code ? `${open.coupon_code} (−${money(open.coupon_discount, open.currency)})` : null], ["Customer pays", money(paidOf(open), open.currency)], ["Payment method", open.payment_method === "direct" ? "Direct payment" : "Wallet credits"], ["Payment ID", open.payment_order_id], ["Payment reference", open.payment_reference], ["Paid at", open.paid_at && new Date(open.paid_at).toLocaleString()], ["UG cost (at purchase)", money(open.cost_price, open.currency)], ["UG charged", open.amount_charged != null ? money(open.amount_charged, open.currency) : null],
                ["Profit", money(open.profit, open.currency)], ["Pricing", `${open.pricing_mode}${open.markup_percent != null ? ` · ${open.markup_percent}%` : ""}${open.markup_fixed ? ` · +${open.markup_fixed}` : ""}`],
                ["Refunded to wallet credits", open.customer_refunded ? `Yes (${money(paidOf(open), open.currency)})` : "No"], ["Error", open.error_code ? `${open.error_code}: ${open.error_message}` : null],
                ["Created", new Date(open.created_at).toLocaleString()], ["Completed", open.completed_at && new Date(open.completed_at).toLocaleString()], ["Failed", open.failed_at && new Date(open.failed_at).toLocaleString()]] as [string, string | null][])
                .filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-border py-1"><span className="text-muted-foreground">{k}</span><span className="text-right break-all">{v}</span></div>)}
            </div>
            <div><p className="font-medium text-sm mb-1">Timeline</p>
              {(open.timeline ?? []).map((t, i) => <div key={i} className="text-xs border-l-2 border-primary pl-2 py-1"><span className="text-muted-foreground">{new Date(t.at).toLocaleString()}</span> · {t.note}</div>)}</div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={!!busy || open.manual_resolved} onClick={() => run("st", () => callUG("status", { id: open.id }), "Status refreshed")}>{busy === "st" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <RefreshCw className="h-3 w-3 mr-1" />}Refresh status</Button>
              {["pending", "processing"].includes(open.status) && !open.ug_order_id && (
                <Button size="sm" disabled={!!busy} onClick={() => run("retry", () => callUG("retry", { id: open.id }), "Re-sent with the same key")}>Retry safely</Button>)}
            </div>
            <ManualResolve order={open} run={run} busy={busy} />
          </>}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function ApiSettings({ balance, health, onTested }: {
  balance: { amount?: number; currency?: string; error?: string } | null;
  health: { products_ok: boolean; auth_ok: boolean; orders_ok?: boolean; blocker?: { code: string; message: string } | null; auth_error: { message?: string } | null; latency_ms: number } | null;
  onTested: () => Promise<void>;
}) {
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const testConnection = async () => {
    setTesting(true);
    try {
      await onTested();
      toast.success("Connection test completed");
    } finally {
      setTesting(false);
    }
  };

  const handleSaveSecrets = async () => {
    if (!apiKey.trim() && !apiSecret.trim()) {
      toast.error("Please enter your UG API Key or UG API Secret");
      return;
    }

    setSaving(true);
    try {
      const secretsToSave: { name: string; value: string }[] = [];
      if (apiKey.trim()) secretsToSave.push({ name: "UG_API_KEY", value: apiKey.trim() });
      if (apiSecret.trim()) secretsToSave.push({ name: "UG_API_SECRET", value: apiSecret.trim() });

      const res = await saveApiSecrets(secretsToSave);
      if (!res.success) {
        throw new Error(res.error || "Failed to update secrets");
      }

      toast.success("UG API credentials saved successfully! Testing connection...");
      setApiKey("");
      setApiSecret("");
      await onTested();
    } catch (e: any) {
      toast.error(e.message || "Failed to save UG API credentials");
    } finally {
      setSaving(false);
    }
  };

  const handleSyncProducts = async () => {
    setSyncing(true);
    try {
      await callUG("sync-products");
      toast.success("Product catalog synced successfully with UG partner API");
      await onTested();
    } catch (e: any) {
      toast.error(e.message || "Product sync failed");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* API Key Configuration Form */}
      <Card className="border-primary/20 bg-card/60 backdrop-blur">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-primary" />
            <div>
              <CardTitle className="text-lg">UG MLBB API Credentials</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Configure your UG partner credentials to enable automated Mobile Legends diamond top-ups and live pricing.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center justify-between">
              <span>UG API Key</span>
              <span className="text-xs text-muted-foreground font-mono">UG_API_KEY</span>
            </label>
            <div className="relative">
              <Input
                type={showKey ? "text" : "password"}
                placeholder="Enter your UG API Key (e.g. ug_key_...)"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="pr-10 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center justify-between">
              <span>UG API Secret</span>
              <span className="text-xs text-muted-foreground font-mono">UG_API_SECRET</span>
            </label>
            <div className="relative">
              <Input
                type={showSecret ? "text" : "password"}
                placeholder="Enter your UG API Secret"
                value={apiSecret}
                onChange={(e) => setApiSecret(e.target.value)}
                className="pr-10 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-2">
            <Button
              className="btn-cta"
              onClick={handleSaveSecrets}
              disabled={saving || (!apiKey.trim() && !apiSecret.trim())}
            >
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Lock className="h-4 w-4 mr-2" />}
              Save & Connect UG API
            </Button>
            <Button variant="outline" disabled={syncing} onClick={handleSyncProducts}>
              {syncing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Sync Products Catalog
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Live Status Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">UG TopUps Live Connection Status</CardTitle>
            <Button variant="outline" size="sm" disabled={testing} onClick={() => void testConnection()}>
              {testing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Test Connection
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3 py-1 border-b border-border/50">
            <span>Authentication / Credentials</span>
            <Badge variant={health?.auth_ok ? "default" : "destructive"}>
              {health?.auth_ok ? "Connected & Active" : "Invalid Key or Disconnected"}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-3 py-1 border-b border-border/50">
            <span>Product Catalog</span>
            <Badge variant={health?.products_ok ? "default" : "destructive"}>
              {health?.products_ok ? "Available" : "Unavailable"}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-3 py-1 border-b border-border/50">
            <span>Order Placement API</span>
            <Badge variant={health?.orders_ok ? "default" : "destructive"}>
              {health?.orders_ok ? "Ready" : "Pending Authentication"}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-3 py-1 border-b border-border/50">
            <span>Partner Wallet Balance</span>
            <span className={balance?.error ? "text-destructive font-mono" : "font-semibold text-emerald-400"}>
              {balance?.error ?? money(balance?.amount, balance?.currency)}
            </span>
          </div>
          {typeof health?.latency_ms === "number" && (
            <div className="flex items-center justify-between gap-3 py-1 border-b border-border/50">
              <span className="text-muted-foreground">API Latency</span>
              <span className="font-mono text-xs">{health.latency_ms} ms</span>
            </div>
          )}
          {health?.auth_error?.message && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs">
              <strong>Error:</strong> {health.auth_error.message}
            </div>
          )}
          {health?.blocker && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
              <strong>Blocker:</strong> {health.blocker.message}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


function Profit({ orders }: { orders: UGOrder[] }) {
  const done = orders.filter((o) => o.status === "completed");
  const since = (days: number) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - days); return d; };
  const sum = (l: UGOrder[], f: (o: UGOrder) => number) => l.reduce((a, o) => a + f(o), 0);
  const costOf = (o: UGOrder) => Number(o.amount_charged ?? o.cost_price);
  const feeOf = (o: UGOrder) => Number(o.payment_fee ?? 0);
  const profitOf = (o: UGOrder) => paidOf(o) - costOf(o) - feeOf(o);
  const inRange = (d: Date) => done.filter((o) => new Date(o.completed_at ?? o.created_at) >= d);
  const gross = sum(done, (o) => Number(o.sell_price)); const disc = sum(done, (o) => Number(o.coupon_discount ?? 0));
  const net = sum(done, paidOf); const cost = sum(done, costOf); const fees = sum(done, feeOf); const profit = net - cost - fees;
  const wallet = done.filter((o) => o.payment_method !== "direct"); const direct = done.filter((o) => o.payment_method === "direct");
  const withCoupon = done.filter((o) => o.coupon_code);
  const byCoupon = Object.values(withCoupon.reduce<Record<string, { code: string; n: number; disc: number; profit: number }>>((acc, o) => {
    const a = (acc[o.coupon_code!] ??= { code: o.coupon_code!, n: 0, disc: 0, profit: 0 }); a.n++; a.disc += Number(o.coupon_discount); a.profit += profitOf(o); return acc;
  }, {})).sort((a, b) => b.n - a.n);
  const byProduct = Object.values(done.reduce<Record<string, { name: string; n: number; sales: number; profit: number }>>((acc, o) => {
    const a = (acc[o.product_id] ??= { name: o.product_name, n: 0, sales: 0, profit: 0 });
    a.n++; a.sales += paidOf(o); a.profit += profitOf(o); return acc;
  }, {})).sort((a, b) => b.n - a.n);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Gross sales (before coupons)" value={money(gross)} /><Stat label="Coupon discounts" value={`− ${money(disc)}`} />
        <Stat label="Net customer revenue" value={money(net)} /><Stat label="UG cost" value={money(cost)} />
        <Stat label="Payment fees" value={fees ? money(fees) : "Not reported"} /><Stat label="Net profit" value={money(profit)} tone={profit < 0 ? "text-destructive" : "text-primary"} />
        <Stat label="Margin" value={`${net ? ((profit / net) * 100).toFixed(1) : 0}%`} /><Stat label="Completed orders" value={done.length} />
        <Stat label="Wallet-credit sales" value={`${money(sum(wallet, paidOf))} (${wallet.length})`} /><Stat label="Direct-payment sales" value={`${money(sum(direct, paidOf))} (${direct.length})`} />
        <Stat label="Orders with coupon" value={withCoupon.length} /><Stat label="Profit per order" value={money(done.length ? profit / done.length : 0)} />
        <Stat label="Profit today" value={money(sum(inRange(since(0)), profitOf))} /><Stat label="Profit last 7 days" value={money(sum(inRange(since(6)), profitOf))} />
        <Stat label="Profit this month" value={money(sum(done.filter((o) => { const d = new Date(o.completed_at ?? o.created_at), n = new Date(); return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); }), profitOf))} />
      </div>
      <p className="text-xs text-muted-foreground">Your payment provider does not report fees per payment, so payment fees are not subtracted unless recorded on an order.</p>
      <Card><CardHeader><CardTitle className="text-lg">Coupon usage</CardTitle></CardHeader><CardContent>
        <Table><TableHeader><TableRow><TableHead>Coupon</TableHead><TableHead>Orders</TableHead><TableHead>Discount given</TableHead><TableHead>Profit</TableHead></TableRow></TableHeader>
          <TableBody>{byCoupon.map((c) => <TableRow key={c.code}><TableCell className="font-mono">{c.code}</TableCell><TableCell>{c.n}</TableCell><TableCell>{money(c.disc)}</TableCell><TableCell className={c.profit < 0 ? "text-destructive" : ""}>{money(c.profit)}</TableCell></TableRow>)}
            {byCoupon.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No completed coupon orders yet</TableCell></TableRow>}</TableBody></Table>
      </CardContent></Card>
      <Card><CardHeader><CardTitle className="text-lg">By package (best sellers first)</CardTitle></CardHeader><CardContent>
        <Table><TableHeader><TableRow><TableHead>Package</TableHead><TableHead>Orders</TableHead><TableHead>Revenue</TableHead><TableHead>Profit</TableHead></TableRow></TableHeader>
          <TableBody>{byProduct.map((p) => <TableRow key={p.name}><TableCell>{p.name}</TableCell><TableCell>{p.n}</TableCell><TableCell>{money(p.sales)}</TableCell><TableCell>{money(p.profit)}</TableCell></TableRow>)}
            {byProduct.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No completed orders yet</TableCell></TableRow>}</TableBody></Table>
      </CardContent></Card>
      <Card><CardHeader><CardTitle className="text-lg">By order</CardTitle></CardHeader><CardContent className="overflow-x-auto">
        <Table><TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Package</TableHead><TableHead>Price</TableHead><TableHead>Coupon</TableHead><TableHead>Paid</TableHead><TableHead>Method</TableHead><TableHead>Cost</TableHead><TableHead>Profit</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
          <TableBody>{done.slice(0, 100).map((o) => <TableRow key={o.id}><TableCell className="font-mono text-xs">{o.order_number}</TableCell><TableCell>{o.product_name}</TableCell><TableCell>{money(o.sell_price)}</TableCell><TableCell className="text-xs">{o.coupon_code ? `${o.coupon_code} −${money(o.coupon_discount)}` : "—"}</TableCell><TableCell>{money(paidOf(o))}</TableCell><TableCell className="text-xs">{o.payment_method}</TableCell><TableCell>{money(costOf(o))}</TableCell><TableCell className={profitOf(o) < 0 ? "text-destructive" : ""}>{money(profitOf(o))}</TableCell><TableCell className="text-xs">{new Date(o.created_at).toLocaleDateString()}</TableCell></TableRow>)}</TableBody></Table>
      </CardContent></Card>
    </div>
  );
}
