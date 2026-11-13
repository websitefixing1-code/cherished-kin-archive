import { useState, type ReactNode } from "react";
import { Check, Copy, Receipt, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { OrderReviewContext, type PaymentMethodType } from "./OrderReviewContext";

export interface ReviewDetail {
  label: string;
  value: ReactNode;
  copyValue?: string;
}

interface OrderReviewLayoutProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  productName: string;
  packageName: string;
  productImage: string;
  amount: number;
  details: ReviewDetail[];
  quantityDetails?: ReactNode;
  coupon?: ReactNode;
  discount?: number;
  balance: number;
  children: ReactNode;
  busy?: boolean;
}

export const OrderReviewLayout = ({
  open,
  onClose,
  orderId,
  productName,
  packageName,
  productImage,
  amount,
  details,
  coupon,
  discount = 0,
  balance,
  children,
  busy = false,
}: OrderReviewLayoutProps) => {
  const [copied, setCopied] = useState<string | null>(null);
  const enoughCredits = balance >= amount;
  const [method, setMethod] = useState<PaymentMethodType>(enoughCredits ? "wallet" : "direct");

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard?.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      // ignore
    }
  };

  // Derive Product Item formatted string: [Product Name] × [Quantity]
  const parseProductItem = () => {
    // If packageName contains e.g. "Diamonds × 2" or "x 2"
    const match = packageName?.match(/(.+?)\s*[×x]\s*(\d+)$/i);
    if (match) {
      return `${match[1].trim()} × ${match[2].trim()}`;
    }
    const name = packageName || productName;
    return `${name} × 1`;
  };

  const productItemText = parseProductItem();

  // Detect whether this is Mobile Legends
  const isMobileLegends =
    productName.toLowerCase().includes("mobile") ||
    details.some((d) => /zone/i.test(d.label));

  // Mobile Legends details extraction:
  // Player ID: [User ID]
  // Zone ID: [Zone ID]
  // Username: [Player Name]
  const mlPlayerId = details.find((d) => /user id|player id|uid/i.test(d.label));
  const mlZoneId = details.find((d) => /zone/i.test(d.label));
  const mlUsername = details.find((d) => /player name|username|name/i.test(d.label));

  // General game details extraction:
  // Player ID: [Player UID]
  // Username: [Player Name]
  const generalPlayerId = details.find((d) => /player id|pubg id|user id|uid/i.test(d.label));
  const generalUsername = details.find((d) => /player name|username|character name|name/i.test(d.label));

  // Extra details like WhatsApp or Email if customer provided them
  const extraDetails = details.filter(
    (d) =>
      !/user id|player id|uid|zone|player name|username|character name|total|diamond|delivery/i.test(
        d.label
      )
  );

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent
        className="max-h-[94dvh] w-[calc(100%-1.25rem)] max-w-[420px] gap-0 overflow-y-auto rounded-[28px] border border-white/10 bg-[#091122]/95 p-0 shadow-2xl shadow-indigo-950/40 backdrop-blur-2xl sm:w-full"
      >
        <DialogTitle className="sr-only">Order Summary</DialogTitle>
        <DialogDescription className="sr-only">
          Review your order details and select your payment method
        </DialogDescription>

        <OrderReviewContext.Provider value={{ method, setMethod }}>
          <div className="p-4 sm:p-5 space-y-3.5">
            {/* Header: Compact app-style bar */}
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-indigo-500/30 text-primary shadow-xs">
                  <Receipt className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground leading-tight">
                    Order Summary
                  </h3>
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="font-mono text-primary font-semibold">#{orderId}</span>
                    <button
                      type="button"
                      onClick={() => copy(orderId, "Order ID")}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                      title="Copy Order ID"
                    >
                      {copied === "Order ID" ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onClose}
                disabled={busy}
                className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-white/10"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Receipt Card Body */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 sm:p-3.5 space-y-3 shadow-inner">
              {/* 1. Selected Products */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 mb-1.5">
                  Selected Products
                </p>
                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm bg-white/[0.02] rounded-xl p-2.5 border border-white/5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {productImage && (
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-muted/20">
                        <img
                          src={productImage}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="block text-[11px] text-muted-foreground">
                        Product Item:
                      </span>
                      <strong className="block truncate text-xs sm:text-sm font-bold text-foreground">
                        {productItemText}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. User Details */}
              <div className="pt-2 border-t border-white/5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 mb-1.5">
                  User Details
                </p>
                <div className="rounded-xl bg-white/[0.02] p-2.5 border border-white/5 space-y-1.5 text-xs sm:text-sm">
                  {isMobileLegends ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Player ID:</span>
                        <span className="font-semibold text-foreground flex items-center gap-1 font-mono">
                          {mlPlayerId?.value || "—"}
                          {mlPlayerId?.copyValue && (
                            <button
                              type="button"
                              onClick={() => copy(mlPlayerId.copyValue!, "Player ID")}
                              className="text-muted-foreground hover:text-foreground"
                            >
                              {copied === "Player ID" ? (
                                <Check className="h-3 w-3 text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Zone ID:</span>
                        <span className="font-semibold text-foreground flex items-center gap-1 font-mono">
                          {mlZoneId?.value || "—"}
                          {mlZoneId?.copyValue && (
                            <button
                              type="button"
                              onClick={() => copy(mlZoneId.copyValue!, "Zone ID")}
                              className="text-muted-foreground hover:text-foreground"
                            >
                              {copied === "Zone ID" ? (
                                <Check className="h-3 w-3 text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Username:</span>
                        <span className="font-semibold text-foreground">
                          {mlUsername?.value || "—"}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      {generalPlayerId && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Player ID:</span>
                          <span className="font-semibold text-foreground flex items-center gap-1 font-mono">
                            {generalPlayerId.value}
                            {generalPlayerId.copyValue && (
                              <button
                                type="button"
                                onClick={() => copy(generalPlayerId.copyValue!, "Player ID")}
                                className="text-muted-foreground hover:text-foreground"
                              >
                                {copied === "Player ID" ? (
                                  <Check className="h-3 w-3 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </button>
                            )}
                          </span>
                        </div>
                      )}

                      {generalUsername && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Username:</span>
                          <span className="font-semibold text-foreground">
                            {generalUsername.value}
                          </span>
                        </div>
                      )}

                      {!generalPlayerId && !generalUsername && details.length > 0 && (
                        details.map((d) => (
                          <div key={d.label} className="flex items-center justify-between">
                            <span className="text-muted-foreground">{d.label}:</span>
                            <span className="font-semibold text-foreground flex items-center gap-1">
                              {d.value}
                              {d.copyValue && (
                                <button
                                  type="button"
                                  onClick={() => copy(d.copyValue!, d.label)}
                                  className="text-muted-foreground hover:text-foreground"
                                >
                                  {copied === d.label ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </button>
                              )}
                            </span>
                          </div>
                        ))
                      )}
                    </>
                  )}

                  {/* Any extra customer entered fields (e.g. WhatsApp, etc.) */}
                  {extraDetails.map((d) => (
                    <div key={d.label} className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{d.label}:</span>
                      <span className="font-medium text-foreground">{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Payment Method & Amount */}
              <div className="pt-2 border-t border-white/5 space-y-1.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Payment Method:</span>
                  <span
                    className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-tight transition-all",
                      method === "wallet"
                        ? "bg-purple-500/15 border border-purple-500/30 text-purple-300"
                        : "bg-blue-500/15 border border-blue-500/30 text-blue-300"
                    )}
                  >
                    {method === "wallet" ? "Wallet Pay" : "QR Pay"}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-400 text-xs">
                    <span>Coupon Discount:</span>
                    <span className="font-semibold">−Rs. {discount.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 border-t border-white/5">
                  <span className="font-bold text-foreground">Amount:</span>
                  <span className="text-base sm:text-lg font-black text-primary tracking-tight">
                    Rs. {amount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Optional Coupon Code input */}
            {coupon && (
              <div className="pt-0.5">
                {coupon}
              </div>
            )}

            {/* Below order details: Payment Method Selection & Actions */}
            <div className="pt-1 space-y-2.5">
              {children}

              <Button
                type="button"
                variant="ghost"
                className="h-9 w-full text-xs text-muted-foreground hover:text-foreground"
                onClick={onClose}
                disabled={busy}
              >
                Edit Order
              </Button>
            </div>
          </div>
        </OrderReviewContext.Provider>
      </DialogContent>
    </Dialog>
  );
};
