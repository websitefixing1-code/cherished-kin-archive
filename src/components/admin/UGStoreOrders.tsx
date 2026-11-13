import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, RefreshCw, Send } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { callUG, money } from "@/lib/ugMlbbApi";

type Item = { product_id: string; state: string; ugOrderId: string | null; code: string | null; message: string | null };
type StoreOrder = {
  id: string; order_number: string; package_name: string; price: number; status: string; payment_method: string;
  created_at: string; product_details: { uid?: string; zone_id?: string; player_name?: string } | null;
  failure_reason: string | null;
  metadata: {
    ug_items?: Item[]; ug_completed?: boolean; ug_review?: boolean; ug_review_reason?: string; manual_delivery?: boolean;
    manual_reason?: string; refunded?: boolean; ug_order_ids?: string[]; ug_responses?: { response?: { error?: { message?: string } } }[];
  } | null;
};

type Delivery = "auto" | "delivering" | "review" | "manual" | "refunded" | "waiting" | "by_staff" | "cancelled";

/** How this store order was (or will be) delivered. */
const deliveryOf = (o: StoreOrder): Delivery => {
  const m = o.metadata ?? {};
  if (o.status === "completed") return m.ug_completed ? "auto" : "by_staff";
  if (o.status === "canceled") return m.refunded ? "refunded" : "cancelled";
  if (m.ug_review) return "review";
  if (m.manual_delivery) return "manual";
  if (o.status === "processing") return "delivering";
  return "waiting";
};

const LABEL: Record<Delivery, string> = {
  auto: "Delivered by UG", delivering: "With UG", review: "Needs check", manual: "Manual pack",
  refunded: "Refunded", waiting: "Not sent yet", by_staff: "Completed by staff", cancelled: "Cancelled",
};
const VARIANT: Record<Delivery, "default" | "secondary" | "destructive" | "outline"> = {
  auto: "default", delivering: "secondary", review: "destructive", manual: "outline",
  refunded: "outline", waiting: "secondary", by_staff: "outline", cancelled: "outline",
};

const reasonOf = (o: StoreOrder) => {
  const m = o.metadata ?? {};
  const bad = m.ug_items?.find((i) => i.state !== "completed" && i.state !== "accepted");
  return m.ug_review_reason || m.manual_reason || bad?.message || m.ug_responses?.find((r) => r.response?.error)?.response?.error?.message || o.failure_reason || "";
};

export const UGStoreOrders = () => {
  const [rows, setRows] = useState<StoreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("product_orders")
      .select("id,order_number,package_name,price,status,payment_method,created_at,product_details,failure_reason,metadata")
      .eq("product_category", "mobile_legends")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) toast.error(error.message);
    setRows((data ?? []) as unknown as StoreOrder[]);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const counts = useMemo(() => {
    const c: Partial<Record<Delivery, number>> = {};
    rows.forEach((o) => { const d = deliveryOf(o); c[d] = (c[d] ?? 0) + 1; });
    return c;
  }, [rows]);

  const send = async (o: StoreOrder) => {
    setBusy(o.id);
    try {
      const r = await callUG<{ status?: string; error?: string; manual?: boolean }>("process-product-order", { id: o.id });
      if (r.status === "completed") toast.success(`${o.order_number} delivered by UG`);
      else if (r.manual) toast.info(`${o.order_number} is a manual pack`);
      else toast.message(`${o.order_number}: ${r.error ?? r.status ?? "checked"}`);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {(["auto", "delivering", "review", "waiting", "manual", "refunded", "by_staff"] as Delivery[]).map((d) => (
          <Card key={d}><CardContent className="pt-4">
            <p className="text-2xl font-bold text-foreground">{counts[d] ?? 0}</p>
            <p className="text-xs text-muted-foreground">{LABEL[d]}</p>
          </CardContent></Card>
        ))}
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg">Store orders (Wallet Pay and QR Pay)</CardTitle>
            <p className="text-xs text-muted-foreground">Paid orders go to UG right away. A check runs every 2 minutes for anything missed.</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => void load()}><RefreshCw className="h-4 w-4 mr-1" />Refresh</Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Order</TableHead><TableHead>Pack</TableHead><TableHead>Player</TableHead><TableHead>Paid</TableHead>
              <TableHead>Delivery</TableHead><TableHead>UG order</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {rows.map((o) => {
                const d = deliveryOf(o);
                const reason = d === "auto" ? "" : reasonOf(o);
                return (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-xs">{o.order_number}<div className="text-muted-foreground">{new Date(o.created_at).toLocaleString()}</div></TableCell>
                    <TableCell>{o.package_name}</TableCell>
                    <TableCell className="text-xs">{o.product_details?.uid} ({o.product_details?.zone_id})
                      {o.product_details?.player_name && <div className="text-muted-foreground">{o.product_details.player_name}</div>}</TableCell>
                    <TableCell className="text-xs">{money(o.price)}<div className="text-muted-foreground">{o.payment_method === "direct" ? "QR Pay" : "Wallet Pay"}</div></TableCell>
                    <TableCell><Badge variant={VARIANT[d]}>{LABEL[d]}</Badge>
                      {reason && <div className="text-xs text-muted-foreground mt-1 max-w-56">{reason}</div>}</TableCell>
                    <TableCell className="font-mono text-xs">{(o.metadata?.ug_order_ids ?? []).join(", ") || "—"}</TableCell>
                    <TableCell>
                      {(d === "waiting" || d === "delivering") && (
                        <Button size="sm" variant="outline" disabled={busy === o.id} onClick={() => void send(o)}>
                          {busy === o.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3 mr-1" />}
                          {d === "waiting" ? "Send to UG" : "Check"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {rows.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">No Mobile Legends orders yet</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
