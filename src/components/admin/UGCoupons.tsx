import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { money, ugDb, type UGAdminProduct, type UGCoupon } from "@/lib/ugMlbbApi";

type Form = {
  id?: string; code: string; description: string; discount_type: "percent" | "fixed"; discount_value: string; min_order: string;
  max_discount: string; usage_limit: string; per_user_limit: string; starts_at: string; expires_at: string;
  active: boolean; allow_loss: boolean; product_ids: string[];
};
const empty: Form = { code: "", description: "", discount_type: "percent", discount_value: "", min_order: "0", max_discount: "", usage_limit: "", per_user_limit: "1", starts_at: "", expires_at: "", active: true, allow_loss: false, product_ids: [] };
const toLocal = (s: string | null) => (s ? new Date(new Date(s).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

const stateOf = (c: UGCoupon) => {
  const now = Date.now();
  if (!c.active) return { l: "Disabled", v: "outline" as const };
  if (c.expires_at && new Date(c.expires_at).getTime() < now) return { l: "Expired", v: "destructive" as const };
  if (c.starts_at && new Date(c.starts_at).getTime() > now) return { l: "Scheduled", v: "secondary" as const };
  if (c.remaining === 0) return { l: "Used up", v: "secondary" as const };
  return { l: "Active", v: "default" as const };
};

export function UGCoupons({ products }: { products: UGAdminProduct[] }) {
  const [list, setList] = useState<UGCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(""); const [st, setSt] = useState("all");
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState<UGCoupon | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await ugDb.from("ug_coupon_stats").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message); else setList(data ?? []);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const shown = useMemo(() => list.filter((c) => {
    const s = q.trim().toUpperCase();
    if (s && !c.code.includes(s) && !(c.description ?? "").toUpperCase().includes(s)) return false;
    return st === "all" || stateOf(c).l.toLowerCase() === st;
  }), [list, q, st]);

  const edit = (c: UGCoupon) => setForm({
    id: c.id, code: c.code, description: c.description ?? "", discount_type: c.discount_type, discount_value: String(c.discount_value),
    min_order: String(c.min_order ?? 0), max_discount: c.max_discount != null ? String(c.max_discount) : "", usage_limit: c.usage_limit != null ? String(c.usage_limit) : "",
    per_user_limit: c.per_user_limit != null ? String(c.per_user_limit) : "", starts_at: toLocal(c.starts_at), expires_at: toLocal(c.expires_at),
    active: c.active, allow_loss: c.allow_loss, product_ids: c.product_ids ?? [],
  });

  const save = async () => {
    if (!form) return;
    const code = form.code.trim().toUpperCase();
    const num = (s: string) => (s.trim() === "" ? null : Number(s));
    const v = Number(form.discount_value);
    if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return toast.error("Code: 3–30 letters, numbers, - or _");
    if (!(v > 0) || (form.discount_type === "percent" && v > 100)) return toast.error("Enter a valid discount value");
    for (const [k, s, int] of [["Minimum order", form.min_order, false], ["Maximum discount", form.max_discount, false], ["Usage limit", form.usage_limit, true], ["Per-customer limit", form.per_user_limit, true]] as const) {
      const n = num(s); if (n != null && (!(n >= 0) || (int && !Number.isInteger(n)))) return toast.error(`${k} is not valid`);
    }
    if (form.starts_at && form.expires_at && new Date(form.expires_at) <= new Date(form.starts_at)) return toast.error("Expiry must be after the start date");
    const row = {
      code, description: form.description.trim() || null, discount_type: form.discount_type, discount_value: v,
      min_order: num(form.min_order) ?? 0, max_discount: num(form.max_discount), usage_limit: num(form.usage_limit), per_user_limit: num(form.per_user_limit),
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null, expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
      active: form.active, allow_loss: form.allow_loss, product_ids: form.product_ids.length ? form.product_ids : null, updated_at: new Date().toISOString(),
    };
    setSaving(true);
    const { error } = form.id ? await ugDb.from("ug_coupons").update(row).eq("id", form.id) : await ugDb.from("ug_coupons").insert(row);
    setSaving(false);
    if (error) return toast.error(error.message.includes("duplicate") ? "That code already exists" : error.message);
    toast.success(form.id ? "Coupon updated" : "Coupon created"); setForm(null); void load();
  };

  const toggle = async (c: UGCoupon) => {
    const { error } = await ugDb.from("ug_coupons").update({ active: !c.active, updated_at: new Date().toISOString() }).eq("id", c.id);
    if (error) toast.error(error.message); else void load();
  };
  const expireNow = async (c: UGCoupon) => {
    const { error } = await ugDb.from("ug_coupons").update({ expires_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", c.id);
    if (error) toast.error(error.message); else { toast.success("Coupon expired"); void load(); }
  };
  const remove = async () => {
    if (!del) return;
    // Used coupons are kept for the order history; they are expired instead of deleted.
    if ((del.used_count ?? 0) > 0) { await expireNow(del); setDel(null); return; }
    const { error } = await ugDb.from("ug_coupons").delete().eq("id", del.id);
    if (error) toast.error(error.message); else { toast.success("Coupon deleted"); void load(); }
    setDel(null);
  };

  // Profit preview for the form (uses current selling prices)
  const preview = useMemo(() => {
    if (!form || !(Number(form.discount_value) > 0)) return [];
    const ps = products.filter((p) => p.enabled && (form.product_ids.length === 0 || form.product_ids.includes(p.product_id)));
    return ps.map((p) => {
      let d = form.discount_type === "percent" ? Math.round(p.sell_price * Number(form.discount_value)) / 100 : Number(form.discount_value);
      if (form.max_discount) d = Math.min(d, Number(form.max_discount));
      d = Math.min(d, p.sell_price - 1);
      const fin = p.sell_price - d;
      const blocked = p.sell_price < Number(form.min_order || 0) || (!form.allow_loss && fin < p.cost_price);
      return { p, d, fin, profit: fin - p.cost_price, blocked };
    });
  }, [form, products]);

  if (loading) return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <Card>
      <CardContent className="pt-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[180px]"><Search className="h-4 w-4 absolute left-2 top-3 text-muted-foreground" /><Input className="pl-8" placeholder="Search code or note…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Select value={st} onValueChange={setSt}><SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>{["all", "active", "scheduled", "expired", "disabled", "used up"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
          <Button onClick={() => setForm({ ...empty })}><Plus className="h-4 w-4 mr-1" />New coupon</Button>
        </div>
        <div className="overflow-x-auto"><Table>
          <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Discount</TableHead><TableHead>Rules</TableHead><TableHead>Used</TableHead><TableHead>Remaining</TableHead><TableHead>Discount given</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>{shown.map((c) => { const s = stateOf(c); return (
            <TableRow key={c.id}>
              <TableCell><button className="font-mono font-semibold hover:underline" onClick={() => edit(c)}>{c.code}</button>{c.description && <div className="text-xs text-muted-foreground">{c.description}</div>}</TableCell>
              <TableCell>{c.discount_type === "percent" ? `${c.discount_value}%` : money(c.discount_value)}{c.max_discount != null && <div className="text-xs text-muted-foreground">max {money(c.max_discount)}</div>}</TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {Number(c.min_order) > 0 && <div>min {money(c.min_order)}</div>}
                {c.per_user_limit != null && <div>{c.per_user_limit}/customer</div>}
                <div>{c.product_ids?.length ? `${c.product_ids.length} package(s)` : "All ML packages"}</div>
                {c.expires_at && <div>until {new Date(c.expires_at).toLocaleDateString()}</div>}
                {c.allow_loss && <div className="text-destructive">loss allowed</div>}
              </TableCell>
              <TableCell>{c.used_count ?? 0}{c.usage_limit != null && ` / ${c.usage_limit}`}</TableCell>
              <TableCell>{c.remaining ?? "∞"}</TableCell>
              <TableCell>{money(c.discount_total ?? 0)}</TableCell>
              <TableCell><Badge variant={s.v}>{s.l}</Badge></TableCell>
              <TableCell className="whitespace-nowrap">
                <Switch checked={c.active} onCheckedChange={() => toggle(c)} className="mr-2 align-middle" />
                <Button size="sm" variant="ghost" onClick={() => edit(c)}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => setDel(c)}><Trash2 className="h-4 w-4" /></Button>
              </TableCell>
            </TableRow>); })}
            {shown.length === 0 && <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground">No coupons</TableCell></TableRow>}
          </TableBody>
        </Table></div>
      </CardContent>

      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto">
          {form && <>
            <DialogHeader><DialogTitle>{form.id ? `Edit ${form.code}` : "New coupon"}</DialogTitle><DialogDescription>Mobile Legends coupons. Existing orders never change when you edit a coupon.</DialogDescription></DialogHeader>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="space-y-1"><Label>Code</Label><Input className="uppercase font-mono" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></div>
              <div className="space-y-1"><Label>Note (admin only)</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="space-y-1"><Label>Discount type</Label>
                <Select value={form.discount_type} onValueChange={(v) => setForm({ ...form, discount_type: v as Form["discount_type"] })}><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="percent">Percentage</SelectItem><SelectItem value="fixed">Fixed amount (Rs)</SelectItem></SelectContent></Select></div>
              <div className="space-y-1"><Label>Discount value {form.discount_type === "percent" ? "(%)" : "(Rs)"}</Label><Input inputMode="decimal" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} /></div>
              <div className="space-y-1"><Label>Minimum order (Rs)</Label><Input inputMode="decimal" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} /></div>
              <div className="space-y-1"><Label>Maximum discount (Rs, optional)</Label><Input inputMode="decimal" value={form.max_discount} onChange={(e) => setForm({ ...form, max_discount: e.target.value })} /></div>
              <div className="space-y-1"><Label>Total usage limit (blank = unlimited)</Label><Input inputMode="numeric" value={form.usage_limit} onChange={(e) => setForm({ ...form, usage_limit: e.target.value })} /></div>
              <div className="space-y-1"><Label>Per-customer limit (blank = unlimited)</Label><Input inputMode="numeric" value={form.per_user_limit} onChange={(e) => setForm({ ...form, per_user_limit: e.target.value })} /></div>
              <div className="space-y-1"><Label>Starts</Label><Input type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} /></div>
              <div className="space-y-1"><Label>Expires</Label><Input type="datetime-local" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} /></div>
              <label className="flex items-center gap-2"><Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />Enabled</label>
              <label className="flex items-center gap-2"><Switch checked={form.allow_loss} onCheckedChange={(v) => setForm({ ...form, allow_loss: v })} />Allow selling below UG cost</label>
            </div>
            <div className="space-y-1 text-sm">
              <Label>Packages (none selected = all Mobile Legends packages)</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 max-h-36 overflow-y-auto border border-border rounded-md p-2">
                {products.map((p) => (
                  <label key={p.product_id} className="flex items-center gap-2 text-xs">
                    <Checkbox checked={form.product_ids.includes(p.product_id)} onCheckedChange={(c) => setForm({ ...form, product_ids: c ? [...form.product_ids, p.product_id] : form.product_ids.filter((x) => x !== p.product_id) })} />{p.name}
                  </label>
                ))}
              </div>
            </div>
            {preview.length > 0 && (
              <div className="text-xs"><p className="font-medium mb-1">Preview: UG cost → selling price → discount → customer pays → profit</p>
                <div className="max-h-44 overflow-y-auto"><Table><TableBody>{preview.map(({ p, d, fin, profit, blocked }) => (
                  <TableRow key={p.product_id} className={blocked ? "opacity-50" : ""}>
                    <TableCell className="py-1">{p.name}</TableCell><TableCell className="py-1">{money(p.cost_price)}</TableCell><TableCell className="py-1">{money(p.sell_price)}</TableCell>
                    <TableCell className="py-1">−{money(d)}</TableCell><TableCell className="py-1 font-medium">{money(fin)}</TableCell>
                    <TableCell className={`py-1 ${profit < 0 ? "text-destructive" : "text-primary"}`}>{money(profit)}</TableCell>
                    <TableCell className="py-1">{blocked && "not usable"}</TableCell>
                  </TableRow>))}</TableBody></Table></div>
              </div>
            )}
            <div className="flex gap-2"><Button className="flex-1" onClick={save} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Save</Button><Button variant="outline" onClick={() => setForm(null)}>Cancel</Button></div>
          </>}
        </DialogContent>
      </Dialog>

      <Dialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Remove {del?.code}?</DialogTitle>
            <DialogDescription>{(del?.used_count ?? 0) > 0 ? "This coupon has been used, so it will be expired now (kept for order records) instead of deleted." : "This coupon has never been used and will be deleted."}</DialogDescription></DialogHeader>
          <div className="flex gap-2"><Button variant="destructive" className="flex-1" onClick={remove}>{(del?.used_count ?? 0) > 0 ? "Expire now" : "Delete"}</Button><Button variant="outline" onClick={() => setDel(null)}>Cancel</Button></div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
