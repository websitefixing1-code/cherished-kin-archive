import { useMemo, useState } from "react";
import { Check, Copy, Loader2, RotateCcw, ShoppingBag } from "lucide-react";
import { format } from "date-fns";
import type { Order } from "@/lib/orderApi";
import { Button } from "@/components/ui/button";
import { customerStatusLabel } from "@/lib/paymentHealthRules";

interface OrderHistoryCardProps {
  orders: Order[];
  loading: boolean;
  error: string | null;
}

type OrderFilter = "all" | "confirmed" | "cancelled";

const readDetail = (order: Order, keys: string[]) => {
  for (const key of keys) {
    const value = order.product_details?.[key] ?? order.metadata?.[key];
    if (typeof value === "string" && value.trim()) return value;
    if (typeof value === "number") return String(value);
  }
  return "—";
};

const statusLabel = (status: Order["status"]) => customerStatusLabel(status);

const statusClass = (status: Order["status"]) => {
  if (status === "completed" || status === "confirmed") return "border-green-500/40 bg-green-500/10 text-green-500";
  if (status === "canceled") return "border-destructive/40 bg-destructive/10 text-destructive";
  if (status === "processing") return "border-secondary/40 bg-secondary/10 text-secondary";
  return "border-orange-500/40 bg-orange-500/10 text-orange-500";
};

const OrderHistoryCard = ({ orders, loading, error }: OrderHistoryCardProps) => {
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [copied, setCopied] = useState<string | null>(null);

  const filteredOrders = useMemo(() => orders.filter((order) => {
    if (filter === "confirmed") return order.status === "confirmed" || order.status === "completed";
    if (filter === "cancelled") return order.status === "canceled";
    return true;
  }), [filter, orders]);

  const copy = async (value: string, key: string) => {
    await navigator.clipboard?.writeText(value);
    setCopied(key);
    window.setTimeout(() => setCopied(null), 1800);
  };

  return (
    <section className="space-y-4" aria-label="Order history">
      <div className="rounded-2xl border border-border/25 bg-card p-4 shadow-lg sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground sm:text-2xl">Order History</h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">Real-time records for game top-ups, diamond recharges, and digital codes.</p>
          </div>
          <div className="grid grid-cols-3 rounded-xl border border-border/25 bg-background p-1" role="tablist">
            {(["all", "confirmed", "cancelled"] as const).map((value) => (
              <Button
                key={value}
                type="button"
                variant={filter === value ? "default" : "ghost"}
                size="sm"
                role="tab"
                aria-selected={filter === value}
                onClick={() => setFilter(value)}
                id={`filter-tab-${value}`}
                className="rounded-lg px-3 capitalize"
              >
                {value}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center rounded-2xl border border-border/25 bg-card py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-12 text-center text-destructive">{error}</div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-border/25 bg-card px-4 py-14 text-center">
          {orders.length ? <RotateCcw className="mx-auto mb-3 h-8 w-8 text-muted-foreground" /> : <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />}
          <h3 className="font-bold text-foreground">No {filter === "all" ? "" : `${filter} `}orders</h3>
          <p className="mt-1 text-sm text-muted-foreground">Your matching orders will appear here.</p>
          {filter !== "all" && <Button className="mt-4" onClick={() => setFilter("all")}>View all orders</Button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredOrders.map((order) => {
            const playerId = readDetail(order, ["uid", "user_id", "player_id", "pubg_id", "account_id"]);
            const username = readDetail(order, ["username", "player_name", "email", "account_email"]);
            const message = order.admin_remarks || readDetail(order, ["redeem_code", "message", "delivery_note"]);
            const codeMatch = message.match(/redeem code\s*:\s*([A-Za-z0-9-_]+)/i);
            const storedCode = readDetail(order, ["redeem_code"]);
            const redeemCode = codeMatch?.[1] || (storedCode !== "—" ? storedCode : null);
            return (
              <article id={`order-card-${order.id}`} key={order.id} className="relative overflow-hidden rounded-2xl border border-border/25 bg-card shadow-lg transition-colors hover:border-primary/35">
                <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary via-secondary to-primary" aria-hidden="true" />
                <div className="p-4 pl-5 sm:p-5 sm:pl-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0"><span className="block text-xs text-muted-foreground">Order ID</span><span className="block truncate font-mono text-lg font-bold text-foreground">{order.order_number}</span></div>
                    <span className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold ${statusClass(order.status)}`}>{statusLabel(order.status)}</span>
                  </div>
                  <div className="my-3 h-px bg-border/20" />
                  <div className="space-y-3 text-sm">
                    <Detail label="Username" value={username} />
                    <div className="flex items-center justify-between gap-3">
                      <span className="shrink-0 text-muted-foreground">Player ID</span>
                      <span className="flex min-w-0 items-center gap-1.5 font-mono font-medium text-foreground">
                        <span className="truncate">{playerId}</span>
                        {playerId !== "—" && <Button type="button" variant="ghost" size="icon" className="h-7 w-7" id={`copy-player-id-${order.id}`} onClick={() => copy(playerId, `player-${order.id}`)} aria-label="Copy player ID">{copied === `player-${order.id}` ? <Check className="text-emerald-400" /> : <Copy />}</Button>}
                      </span>
                    </div>
                    <Detail label="Game / Item" value={`${order.product_name} · ${order.package_name}`} />
                    {message !== "—" && (
                      <div className="flex items-start justify-between gap-3">
                        <span className="shrink-0 text-muted-foreground">Message</span>
                        {redeemCode ? (
                          <span className="flex max-w-[75%] flex-wrap items-center justify-end gap-1.5 text-right font-semibold text-foreground">
                            Redeem code: <code className="break-all rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-bold text-primary">{redeemCode}</code>
                            <Button id={`copy-code-${order.id}`} type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => copy(redeemCode, `code-${order.id}`)} aria-label="Copy redeem code">{copied === `code-${order.id}` ? <Check className="text-emerald-400" /> : <Copy />}</Button>
                          </span>
                        ) : <span className="max-w-[75%] break-words text-right font-semibold text-foreground">{message}</span>}
                      </div>
                    )}
                  </div>
                  <div className="my-3 h-px bg-border/20" />
                  <div className="flex items-center justify-between gap-2">
                    <time className="text-xs text-muted-foreground">{format(new Date(order.created_at), "dd MMM yyyy, hh:mm a")}</time>
                    <strong className="text-base text-foreground">Rs {Number(order.price).toLocaleString()}</strong>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

const Detail = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-start justify-between gap-3">
    <span className="shrink-0 text-muted-foreground">{label}</span>
    <span className="min-w-0 break-words text-right font-semibold text-foreground">{value}</span>
  </div>
);

export { OrderHistoryCard };