import { useState, useEffect, useCallback, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Copy,
  ReceiptText,
  ArrowRight,
  Loader2,
  RefreshCw,
  ShoppingBag,
  PlusCircle,
} from "lucide-react";
import { useNavigate } from "@/lib/router-compat";
import { fetchUserWalletTransactions, type WalletTransactionEntry } from "@/lib/creditApi";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface PaymentHistoryProps {
  /** Optional preloaded requests or fallback data */
  requests?: any[];
  /** Optional loading override */
  loading?: boolean;
  /** Optional error message override */
  error?: string | null;
  /** Optional custom view all click handler */
  onViewAll?: () => void;
  /** Number of items to display before View All (default: 6) */
  limit?: number;
}

const formatRupees = (amount: number) => {
  return `Rs. ${Number(amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return dateStr;
  }
};

const getStatusBadge = (status: string) => {
  const upper = String(status || "").toUpperCase();
  if (/COMPLET|SUCCESS|APPROVED|PAID|DELIVERED/.test(upper)) {
    return {
      label: upper === "DELIVERED" ? "Delivered" : upper === "APPROVED" ? "Approved" : "Completed",
      className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-medium",
    };
  }
  if (/PENDING|PROCESSING|QUEUED/.test(upper)) {
    return {
      label: upper === "PROCESSING" ? "Processing" : "Pending",
      className: "border-amber-500/30 bg-amber-500/10 text-amber-400 font-medium",
    };
  }
  if (/FAIL|CANCEL|REJECT/.test(upper)) {
    return {
      label: upper === "REJECTED" ? "Rejected" : upper === "CANCELLED" ? "Cancelled" : "Failed",
      className: "border-rose-500/30 bg-rose-500/10 text-rose-400 font-medium",
    };
  }
  return {
    label: status,
    className: "border-border/40 bg-muted/40 text-muted-foreground",
  };
};

export const PaymentHistory = ({
  loading: externalLoading,
  error: externalError,
  onViewAll,
  limit = 6,
}: PaymentHistoryProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"spent" | "added">("spent");
  const [transactions, setTransactions] = useState<WalletTransactionEntry[]>([]);
  const [internalLoading, setInternalLoading] = useState(true);
  const [internalError, setInternalError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadTransactions = useCallback(async () => {
    if (!user?.id) return;
    try {
      setInternalError(null);
      const items = await fetchUserWalletTransactions();
      setTransactions(items);
    } catch (err: any) {
      console.error("Error loading wallet transactions:", err);
      setInternalError("Failed to load wallet statement.");
    } finally {
      setInternalLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    void loadTransactions();

    if (!user?.id) return;

    // Real-time listener for wallet order changes
    const orderChannel = supabase
      .channel("statement-wallet-orders")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "product_orders",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          void loadTransactions();
        }
      )
      .subscribe();

    // Real-time listener for wallet top-up payment changes
    const paymentChannel = supabase
      .channel("statement-wallet-payments")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "payments",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          void loadTransactions();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(orderChannel);
      void supabase.removeChannel(paymentChannel);
    };
  }, [user?.id, loadTransactions]);

  const spentList = useMemo(
    () => transactions.filter((t) => t.category === "spent"),
    [transactions]
  );

  const addedList = useMemo(
    () => transactions.filter((t) => t.category === "added"),
    [transactions]
  );

  const currentList = activeTab === "spent" ? spentList : addedList;
  const displayedItems = currentList.slice(0, limit);

  const handleCopy = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      navigator.clipboard.writeText(id);
      setCopiedId(id);
      toast.success("Order ID copied to clipboard");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Failed to copy Order ID");
    }
  };

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll();
    } else {
      navigate("/account?tab=wallet");
    }
  };

  const isLoading = externalLoading ?? internalLoading;
  const errorMessage = externalError ?? internalError;

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-gradient-to-b from-[#0B1528]/95 via-[#080F1F]/95 to-[#050A15]/95 p-4 sm:p-6 shadow-2xl backdrop-blur-xl">
      {/* Decorative ambient background glows */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Header */}
      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_15px_rgba(38,247,253,0.15)]">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
              Wallet Statement
            </h3>
            <p className="text-xs text-muted-foreground">
              Live statement of wallet-funded purchases & balance top-ups
            </p>
          </div>
        </div>

        {/* Live Refresh trigger */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void loadTransactions()}
            className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground rounded-lg border border-white/5 bg-white/[0.02]"
            title="Refresh statement"
          >
            <RefreshCw className={cn("h-3.5 w-3.5 mr-1.5", isLoading && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Two Category Tabs */}
      <div className="relative z-10 mt-4 grid grid-cols-2 gap-2 rounded-xl sm:rounded-2xl bg-white/[0.03] p-1.5 border border-white/5">
        {/* Tab 1: Spent Balance */}
        <button
          type="button"
          onClick={() => setActiveTab("spent")}
          className={cn(
            "relative flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200",
            activeTab === "spent"
              ? "bg-gradient-to-r from-rose-500/20 to-red-500/15 border border-rose-500/40 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.15)]"
              : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
          )}
        >
          <div
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-full text-xs",
              activeTab === "spent" ? "bg-rose-500/25 text-rose-300" : "bg-white/10 text-muted-foreground"
            )}
          >
            <ArrowDownRight className="h-3 w-3" />
          </div>
          <span>Spent Balance</span>
          <span
            className={cn(
              "ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold",
              activeTab === "spent" ? "bg-rose-500/30 text-rose-200" : "bg-white/10 text-muted-foreground"
            )}
          >
            {spentList.length}
          </span>
        </button>

        {/* Tab 2: Added Balance */}
        <button
          type="button"
          onClick={() => setActiveTab("added")}
          className={cn(
            "relative flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200",
            activeTab === "added"
              ? "bg-gradient-to-r from-emerald-500/20 to-green-500/15 border border-emerald-500/40 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
              : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
          )}
        >
          <div
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-full text-xs",
              activeTab === "added" ? "bg-emerald-500/25 text-emerald-300" : "bg-white/10 text-muted-foreground"
            )}
          >
            <ArrowUpRight className="h-3 w-3" />
          </div>
          <span>Added Balance</span>
          <span
            className={cn(
              "ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold",
              activeTab === "added" ? "bg-emerald-500/30 text-emerald-200" : "bg-white/10 text-muted-foreground"
            )}
          >
            {addedList.length}
          </span>
        </button>
      </div>

      {/* Transaction List Body */}
      <div className="relative z-10 mt-4">
        {isLoading ? (
          <div className="space-y-2.5 py-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-3.5 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-white/5" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-32 rounded bg-white/5" />
                    <div className="h-3 w-24 rounded bg-white/5" />
                  </div>
                </div>
                <div className="space-y-1.5 text-right">
                  <div className="h-4 w-16 rounded bg-white/5 ml-auto" />
                  <div className="h-4 w-12 rounded bg-white/5 ml-auto" />
                </div>
              </div>
            ))}
          </div>
        ) : errorMessage ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-center">
            <p className="text-xs text-destructive">{errorMessage}</p>
            <Button
              variant="link"
              size="sm"
              onClick={() => void loadTransactions()}
              className="mt-1 h-auto p-0 text-xs text-primary"
            >
              Try again
            </Button>
          </div>
        ) : displayedItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.01] py-8 px-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-muted-foreground">
              {activeTab === "spent" ? (
                <ShoppingBag className="h-6 w-6 text-muted-foreground/60" />
              ) : (
                <PlusCircle className="h-6 w-6 text-muted-foreground/60" />
              )}
            </div>
            <p className="mt-3 text-sm font-semibold text-foreground">
              {activeTab === "spent"
                ? "No Spent Balance Transactions"
                : "No Added Balance Transactions"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
              {activeTab === "spent"
                ? "Orders paid using your Baba wallet balance will appear here. Direct QR and external payments are excluded."
                : "Money successfully loaded into your wallet will show here."}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {displayedItems.map((tx) => {
              const badge = getStatusBadge(tx.status);
              const isSpent = tx.category === "spent";

              return (
                <div
                  key={tx.id}
                  className="group flex items-center justify-between gap-3 sm:gap-4 rounded-xl sm:rounded-2xl border border-white/5 bg-white/[0.02] p-3 sm:p-3.5 transition-all duration-200 hover:border-primary/25 hover:bg-white/[0.05]"
                >
                  {/* Left: Icon & Description */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={cn(
                        "flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border text-xs sm:text-sm font-bold shadow-xs transition-transform group-hover:scale-105",
                        isSpent
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      )}
                    >
                      {isSpent ? (
                        <ArrowDownRight className="h-4 w-4 sm:h-5 sm:w-5" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      {/* Product / Description */}
                      <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {tx.title}
                      </p>

                      {/* Transaction/Order ID & Date */}
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          #{tx.orderId}
                        </span>

                        {/* Copy button */}
                        <button
                          type="button"
                          onClick={(e) => handleCopy(tx.orderId, e)}
                          className="inline-flex items-center rounded px-1 py-0.5 text-[10px] text-muted-foreground hover:bg-white/10 hover:text-foreground transition-colors"
                          title="Copy Order ID"
                        >
                          {copiedId === tx.orderId ? (
                            <Check className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>

                        <span className="text-white/20">·</span>
                        <span className="text-[11px] text-muted-foreground/80 whitespace-nowrap">
                          {formatDateTime(tx.date)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Amount & Status */}
                  <div className="shrink-0 text-right">
                    <p
                      className={cn(
                        "text-sm sm:text-base font-bold tabular-nums tracking-tight",
                        isSpent ? "text-rose-400" : "text-emerald-400"
                      )}
                    >
                      {isSpent ? "−" : "+"}
                      {formatRupees(tx.amount)}
                    </p>

                    <div className="mt-1 flex justify-end">
                      <Badge
                        variant="outline"
                        className={cn("text-[10px] sm:text-[11px] px-2 py-0.2 rounded-md", badge.className)}
                      >
                        {badge.label}
                      </Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Option: View All Transactions */}
      <div className="relative z-10 mt-4 pt-3 border-t border-white/5">
        <Button
          variant="ghost"
          onClick={handleViewAll}
          className="group w-full h-11 rounded-xl sm:rounded-2xl border border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary hover:text-primary font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs"
        >
          <ReceiptText className="h-4 w-4" />
          <span>View All Transactions</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </div>
    </div>
  );
};
