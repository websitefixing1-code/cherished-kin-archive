import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Check, Copy, Plus, Printer, Search, Wallet } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card } from "./ProfileTab";
import { TopUpModal } from "@/components/topup/TopUpModal";
import { errMsg, fmtDate } from "@/lib/accountApi";
import { toast } from "@/hooks/use-toast";
import { fetchUserWalletTransactions } from "@/lib/creditApi";

type Tx = {
  id: string;
  kind: "credit" | "debit";
  title: string;
  amount: number;
  status: string;
  date: string;
  ref: string;
  raw: Record<string, unknown>;
};

const PAGE = 10;
const rs = (n: number) =>
  `Rs ${Number(n || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const WalletTab = () => {
  const { user, profile } = useAuth();
  const tz = profile?.preferences?.timezone;
  const [txs, setTxs] = useState<Tx[] | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [categoryTab, setCategoryTab] = useState<"spent" | "added">("spent");
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Tx | null>(null);
  const [topup, setTopup] = useState(false);

  const load = useCallback(async () => {
    setLoadErr("");
    try {
      const items = await fetchUserWalletTransactions();
      const list: Tx[] = items.map((t) => ({
        id: t.id,
        kind: t.category === "added" ? ("credit" as const) : ("debit" as const),
        title: t.title,
        amount: t.amount,
        status: t.status,
        date: t.date,
        ref: t.orderId,
        raw: t.raw || {},
      }));
      setTxs(list);
    } catch (e: any) {
      setLoadErr(errMsg(e));
      setTxs([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const spentCount = useMemo(() => (txs || []).filter((t) => t.kind === "debit").length, [txs]);
  const addedCount = useMemo(() => (txs || []).filter((t) => t.kind === "credit").length, [txs]);

  const filtered = useMemo(() => {
    return (txs || []).filter((t) => {
      // Filter by category tab
      const matchesCategory = categoryTab === "spent" ? t.kind === "debit" : t.kind === "credit";
      if (!matchesCategory) return false;

      // Filter by search query
      if (q && !`${t.title} ${t.ref}`.toLowerCase().includes(q.toLowerCase())) {
        return false;
      }

      // Filter by status dropdown
      if (filter !== "all") {
        if (
          filter === "completed" &&
          !/complet|success|paid|confirm|approved|delivered/i.test(t.status)
        )
          return false;
        if (filter === "pending" && !/pend|scan|process|queue/i.test(t.status)) return false;
      }

      return true;
    });
  }, [txs, categoryTab, q, filter]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice((page - 1) * PAGE, page * PAGE);
  const ok = (s: string) => /complet|success|paid|confirm|approved|delivered/i.test(s);
  const since = Date.now() - 30 * 86400000;
  const spent30 = (txs || []).filter((t) => t.kind === "debit" && +new Date(t.date) > since && !/cancel|fail|refund/i.test(t.status)).reduce((s, t) => s + t.amount, 0);
  const added30 = (txs || []).filter((t) => t.kind === "credit" && +new Date(t.date) > since && ok(t.status)).reduce((s, t) => s + t.amount, 0);

  const printReceipt = (t: Tx) => {
    const w = window.open("", "_blank", "width=480,height=640");
    if (!w) return toast({ title: "Allow pop-ups to print receipts", variant: "destructive" });
    const esc = (s: unknown) =>
      String(s ?? "").replace(
        /[&<>"]/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!)
      );
    w.document.write(`<html><head><title>Receipt ${esc(t.ref)}</title><style>body{font-family:system-ui;padding:24px;color:#111}h1{font-size:20px}td{padding:6px 0}td:last-child{text-align:right;font-weight:600}table{width:100%;border-collapse:collapse}tr{border-bottom:1px solid #eee}</style></head><body><h1>Baba Gaming Store — Receipt</h1><table>
      <tr><td>Reference</td><td>${esc(t.ref)}</td></tr><tr><td>Date</td><td>${esc(fmtDate(t.date, tz))}</td></tr><tr><td>Description</td><td>${esc(t.title)}</td></tr><tr><td>Type</td><td>${t.kind === "credit" ? "Payment / credit" : "Wallet purchase"}</td></tr><tr><td>Status</td><td>${esc(t.status)}</td></tr><tr><td>Amount</td><td>${esc(rs(t.amount))}</td></tr>
      <tr><td>Billed to</td><td>${esc(profile?.full_name || profile?.username || user?.email)}</td></tr>
      </table><p style="margin-top:24px;font-size:12px;color:#666">Thank you for your purchase.</p><script>window.print()</script></body></html>`);
    w.document.close();
  };

  return (
    <div className="space-y-5">
      <div className="relative p-[1.5px] rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 shadow-xl shadow-indigo-950/20">
        <section className="relative overflow-hidden rounded-[calc(1.5rem-1.5px)] bg-gradient-to-br from-card via-card to-background p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">Available balance</p>
          <p className="text-3xl font-black sm:text-4xl">{rs(profile?.balance || 0)}</p>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Added (30d)</p>
              <p className="font-semibold">{rs(added30)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Spent (30d)</p>
              <p className="font-semibold text-rose-500">{rs(spent30)}</p>
            </div>
          </div>
          <Button className="mt-4 h-11 rounded-2xl" onClick={() => setTopup(true)}>
            <Plus /> Add balance
          </Button>
          <Wallet className="pointer-events-none absolute -bottom-6 -right-4 h-32 w-32 text-primary/10" aria-hidden />
        </section>
      </div>

      <Card
        title="Wallet Statement & Payment History"
        desc="Live statement for wallet purchases & top-ups. Direct payments are excluded."
      >
        {/* Two Category Tabs at top */}
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-white/[0.03] p-1.5 border border-white/5 mb-4">
          <button
            type="button"
            onClick={() => {
              setCategoryTab("spent");
              setPage(1);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              categoryTab === "spent"
                ? "bg-gradient-to-r from-rose-500/20 to-red-500/15 border border-rose-500/40 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.15)]"
                : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
            }`}
          >
            <div
              className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                categoryTab === "spent" ? "bg-rose-500/25 text-rose-300" : "bg-white/10 text-muted-foreground"
              }`}
            >
              <ArrowDownRight className="h-3 w-3" />
            </div>
            <span>Spent Balance</span>
            <span
              className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                categoryTab === "spent" ? "bg-rose-500/30 text-rose-200" : "bg-white/10 text-muted-foreground"
              }`}
            >
              {spentCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCategoryTab("added");
              setPage(1);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              categoryTab === "added"
                ? "bg-gradient-to-r from-emerald-500/20 to-green-500/15 border border-emerald-500/40 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
            }`}
          >
            <div
              className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                categoryTab === "added" ? "bg-emerald-500/25 text-emerald-300" : "bg-white/10 text-muted-foreground"
              }`}
            >
              <ArrowUpRight className="h-3 w-3" />
            </div>
            <span>Added Balance</span>
            <span
              className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                categoryTab === "added" ? "bg-emerald-500/30 text-emerald-200" : "bg-white/10 text-muted-foreground"
              }`}
            >
              {addedCount}
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9 bg-white/[0.02]"
              placeholder="Search by product or order ID"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select
            value={filter}
            onValueChange={(v) => {
              setFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="sm:w-36 bg-white/[0.02]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-4 space-y-2">
          {txs === null ? (
            [0, 1, 2].map((i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)
          ) : loadErr ? (
            <div className="rounded-xl border border-destructive/30 p-4 text-sm text-destructive">
              {loadErr}{" "}
              <Button
                variant="link"
                onClick={() => {
                  setTxs(null);
                  void load();
                }}
              >
                Retry
              </Button>
            </div>
          ) : shown.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {categoryTab === "spent"
                ? "No spent balance transactions match your criteria."
                : "No added balance transactions match your criteria."}
            </p>
          ) : (
            shown.map((t) => {
              const isSpent = t.kind === "debit";
              return (
                <div
                  key={`${t.kind}-${t.id}`}
                  onClick={() => setDetail(t)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-border/30 bg-white/[0.02] p-3 text-left transition-colors hover:bg-primary/5 hover:border-primary/25 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                        isSpent
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      }`}
                    >
                      {isSpent ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{t.title}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="font-mono text-[11px]">#{t.ref}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(t.ref);
                            setCopiedId(t.ref);
                            toast({ title: "Order ID copied" });
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className="inline-flex items-center rounded p-0.5 text-[10px] text-muted-foreground hover:bg-white/10 hover:text-foreground"
                          title="Copy reference"
                        >
                          {copiedId === t.ref ? (
                            <Check className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                        <span>·</span>
                        <span className="text-[11px] whitespace-nowrap">{fmtDate(t.date, tz)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={`text-sm sm:text-base font-bold ${
                        isSpent ? "text-rose-400" : "text-emerald-400"
                      }`}
                    >
                      {isSpent ? "−" : "+"}
                      {rs(t.amount)}
                    </p>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        ok(t.status)
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                          : /fail|cancel|expire/i.test(t.status)
                          ? "border-destructive/40 bg-destructive/15 text-destructive"
                          : "border-amber-500/40 bg-amber-500/15 text-amber-400"
                      }`}
                    >
                      {t.status}
                    </Badge>
                  </div>
                </div>
              );
            })
          )}
        </div>
        {pages > 1 && (
          <div className="mt-4 flex items-center justify-between text-sm">
            <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <span className="text-muted-foreground">
              Page {page} of {pages}
            </span>
            <Button size="sm" variant="outline" disabled={page === pages} onClick={() => setPage(page + 1)}>
              Next
            </Button>
          </div>
        )}
      </Card>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-[calc(100vw-1.5rem)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Transaction details</DialogTitle>
          </DialogHeader>
          {detail && (
            <dl className="space-y-2 text-sm">
              {[
                ["Description", detail.title],
                ["Amount", rs(detail.amount)],
                ["Type", detail.kind === "credit" ? "Payment / credit" : "Wallet purchase"],
                ["Status", detail.status],
                ["Reference", detail.ref],
                ["Date", fmtDate(detail.date, tz)],
                ...(detail.raw.failure_reason
                  ? [["Reason", String(detail.raw.failure_reason)]]
                  : []),
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-border/20 pb-2">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="break-all text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => detail && printReceipt(detail)}>
              <Printer /> Print receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <TopUpModal open={topup} onOpenChange={setTopup} />
    </div>
  );
};
