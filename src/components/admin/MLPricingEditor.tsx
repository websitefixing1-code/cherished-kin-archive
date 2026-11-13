import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { callUG, money, ugDb, validMoney, type UGAdminProduct } from "@/lib/ugMlbbApi";

/**
 * Mobile Legends pricing — the only place selling prices are set.
 * Cost comes from UG TopUps (sync); selling price is saved to ug_products,
 * which the backend (ug-mlbb pay/topup) reads to charge customers.
 */
export const MLPricingEditor = () => {
  const [rows, setRows] = useState<UGAdminProduct[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { price: string; enabled: boolean }>>({});
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [p, s] = await Promise.all([
      ugDb.from("ug_admin_products").select("*").order("diamonds"),
      ugDb.from("ug_pricing_settings").select("products_synced_at").eq("id", 1).maybeSingle(),
    ]);
    if (p.error) toast.error(p.error.message);
    const list: UGAdminProduct[] = p.data ?? [];
    setRows(list);
    setSyncedAt(s.data?.products_synced_at ?? null);
    const d: Record<string, { price: string; enabled: boolean }> = {};
    list.forEach((r) => (d[r.product_id] = { price: String(Number(r.sell_price)), enabled: r.enabled }));
    setDrafts(d);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const sync = async () => {
    setBusy("sync");
    try {
      const r = await callUG<{ price_changes?: unknown[] }>("sync-products");
      const n = r.price_changes?.length ?? 0;
      toast.success(`Cost prices updated from UG TopUps${n ? ` · ${n} store price${n > 1 ? "s" : ""} changed` : ""}`);
      await load();
    }
    catch (e) { toast.error(e instanceof Error ? e.message : "Sync failed"); }
    finally { setBusy(null); }
  };

  const save = async (r: UGAdminProduct) => {
    const d = drafts[r.product_id];
    if (!validMoney(d.price) || Number(d.price) <= 0) return toast.error("Enter a valid selling price");
    setBusy(r.product_id);
    try {
      const { error } = await ugDb.from("ug_products").update({
        pricing_mode: "custom", custom_price: Number(d.price), enabled: d.enabled, updated_at: new Date().toISOString(),
      }).eq("product_id", r.product_id);
      if (error) throw error;
      const { data: check } = await ugDb.from("ug_admin_products").select("sell_price").eq("product_id", r.product_id).single();
      if (Number(check?.sell_price) !== Number(d.price)) throw new Error("Price did not save. Please try again.");
      const pushed = await callUG<{ price_changes?: { package: string }[] }>("push-prices");
      const n = pushed.price_changes?.length ?? 0;
      toast.success(`${r.name}: now ${money(Number(d.price))}${n ? ` · updated ${n} store pack${n > 1 ? "s" : ""}` : ""}`);
      await load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Save failed"); }
    finally { setBusy(null); }
  };

  if (loading) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold">Mobile Legends prices</h3>
          <p className="text-xs text-muted-foreground">Cost comes from UG TopUps. The selling price you save here is what customers see and pay everywhere.</p>
        </div>
        <div className="flex items-center gap-2">
          {syncedAt && <span className="text-xs text-muted-foreground">Cost synced {new Date(syncedAt).toLocaleString()}</span>}
          <Button size="sm" variant="outline" onClick={sync} disabled={busy === "sync"}>
            {busy === "sync" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <RefreshCw className="h-4 w-4 mr-1" />}Sync cost from UG
          </Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr className="text-left">
              <th className="p-2">Package</th><th className="p-2">Diamonds</th><th className="p-2">UG ID</th>
              <th className="p-2">Cost</th><th className="p-2">Selling price</th><th className="p-2">Profit</th><th className="p-2">On sale</th><th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const d = drafts[r.product_id] ?? { price: "", enabled: true };
              const sell = Number(d.price) || 0;
              const profit = sell - Number(r.cost_price);
              const pct = Number(r.cost_price) > 0 ? (profit / Number(r.cost_price)) * 100 : 0;
              const dirty = sell !== Number(r.sell_price) || d.enabled !== r.enabled;
              return (
                <tr key={r.product_id} className="border-t border-border">
                  <td className="p-2">{r.name}</td>
                  <td className="p-2">{r.diamonds || "—"}</td>
                  <td className="p-2 font-mono text-xs">{r.product_id}</td>
                  <td className="p-2">{money(r.cost_price)}</td>
                  <td className="p-2"><Input className="w-28 h-8" inputMode="decimal" value={d.price}
                    onChange={(e) => setDrafts({ ...drafts, [r.product_id]: { ...d, price: e.target.value } })} /></td>
                  <td className={`p-2 ${profit < 0 ? "text-destructive" : ""}`}>{money(profit)} <span className="text-xs text-muted-foreground">({pct.toFixed(1)}%)</span></td>
                  <td className="p-2"><Switch checked={d.enabled} onCheckedChange={(v) => setDrafts({ ...drafts, [r.product_id]: { ...d, enabled: v } })} /></td>
                  <td className="p-2"><Button size="sm" disabled={!dirty || busy === r.product_id} onClick={() => save(r)}>
                    {busy === r.product_id ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save"}</Button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
