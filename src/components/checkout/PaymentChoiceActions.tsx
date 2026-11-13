import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Loader2, ShieldCheck, Wallet, QrCode } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "@/lib/router-compat";
import { createPayment, resolveVerifiedProductPrice } from "@/lib/paymentApi";
import { savePendingOrder } from "@/lib/pendingOrder";
import { generateUniqueOrderId, isUniversalOrderId } from "@/lib/orderIdService";
import { purchaseQuantityOf, toPaymentOrder } from "@/lib/directCheckout";
import { fetchUserOrders, type OrderInput } from "@/lib/orderApi";
import { findRecentDuplicate } from "@/lib/paymentHealthRules";
import { usePaymentAvailability } from "@/hooks/usePaymentAvailability";
import { cn } from "@/lib/utils";
import { useOrderReview } from "./OrderReviewContext";

type Method = "wallet" | "direct";

interface PaymentChoiceActionsProps {
  /** Amount the customer has to pay for this order. */
  amount: number;
  /** Wallet balance available right now. */
  balance: number;
  productName: string;
  productId?: string;
  /** Place the order using Wallet Pay. */
  onUseCredits: () => void;
  /** Kept for compatibility — direct QR payments finish on the payment page. */
  onPaidDirectly?: () => void;
  /** Order to place automatically once the QR payment succeeds. */
  pendingOrder?: OrderInput;
  busy?: boolean;
}

/**
 * Compact mobile-app-style payment selector for Baba Gaming Store:
 * [ QR Pay ]    [ Wallet Pay ]
 * - QR Pay → continue to the existing QR payment flow.
 * - Wallet Pay → continue to the existing wallet payment flow.
 * - Dynamically updates the order summary and highlights the selected method.
 */
export const PaymentChoiceActions = ({
  amount,
  balance,
  productName,
  productId,
  onUseCredits,
  pendingOrder,
  busy = false,
}: PaymentChoiceActionsProps) => {
  const enoughCredits = balance >= amount;
  const context = useOrderReview();
  const [localMethod, setLocalMethod] = useState<Method>(enoughCredits ? "wallet" : "direct");
  const [redirecting, setRedirecting] = useState(false);
  const lockRef = useRef(false);
  const navigate = useNavigate();
  const availability = usePaymentAvailability();
  const qrEnabled = availability.data?.enabled === true;
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [duplicateConfirmed, setDuplicateConfirmed] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState(false);

  const currentMethod: Method = !qrEnabled ? "wallet" : context ? context.method : localMethod;

  const handleSelectMethod = (m: Method) => {
    if (m === "direct" && !qrEnabled) return;
    if (m === "wallet" && !enoughCredits) {
      toast.error(
        `Insufficient wallet balance. You have Rs. ${balance.toLocaleString()} but need Rs. ${amount.toLocaleString()}. Please select QR Pay.`
      );
      return;
    }
    if (context) {
      context.setMethod(m);
    } else {
      setLocalMethod(m);
    }
  };

  const startDirectPayment = async () => {
    if (lockRef.current) return;
    lockRef.current = true;
    setRedirecting(true);

    try {
      // 1. Ensure unique universal Order ID (BGXXXXXX format)
      let uniqueOrderId = pendingOrder?.order_number;
      if (!uniqueOrderId || !isUniversalOrderId(uniqueOrderId)) {
        uniqueOrderId = await generateUniqueOrderId();
      }

      // 2. Authoritative price verification from database.
      // The multiplier is the number of packages, never the diamond count.
      const category = pendingOrder?.product_category || productId || "other";
      const pkgName = pendingOrder?.package_name || productName;
      const { verifiedAmount, error: verifyErr } = await resolveVerifiedProductPrice(
        category,
        pkgName,
        purchaseQuantityOf(pendingOrder),
        amount
      );

      if (verifyErr) {
        lockRef.current = false;
        setRedirecting(false);
        toast.error(verifyErr);
        return;
      }

      const chargeAmount = verifiedAmount > 0 ? verifiedAmount : amount;
      if (chargeAmount <= 0) {
        lockRef.current = false;
        setRedirecting(false);
        toast.error("Invalid package price. Please refresh and try again.");
        return;
      }

      // 3. Initiate payment with the verified amount and the full order details
      const result = await createPayment({
        amount: chargeAmount,
        purpose: "product",
        productName: pkgName,
        productId: category,
        mode: "seamless",
        orderId: uniqueOrderId,
        remarks: uniqueOrderId,
        order: pendingOrder ? toPaymentOrder(pendingOrder) : undefined,
      });

      if (!result.success || !result.payment) {
        lockRef.current = false;
        setRedirecting(false);
        toast.error(result.error || "Could not generate payment QR. Please try again.");
        return;
      }

      // 4. The payment service must confirm the order was saved atomically.
      if (pendingOrder) {
        if (!result.payment.order_linked) {
          throw new Error("Your order could not be saved safely. No payment was made. Please contact support.");
        }
        await savePendingOrder(
          result.payment.order_id,
          {
            ...pendingOrder,
            order_number: result.payment.order_id,
            price: chargeAmount,
          },
          productName
        );
      }

      navigate(`/pay/${result.payment.order_id}`);
    } catch (err: any) {
      lockRef.current = false;
      setRedirecting(false);
      toast.error(err?.message || "Payment initialization failed. Please try again.");
    }
  };

  const handlePrimary = async () => {
    if (busy || redirecting || checkingDuplicate) return;
    if (!duplicateConfirmed && pendingOrder && ["freefire", "mobile_legends"].includes(pendingOrder.product_category)) {
      setCheckingDuplicate(true);
      try {
        const playerOf = (d: Record<string, any>) => String(d.uid ?? d.userId ?? d.player_id ?? d.playerId ?? d.user_id ?? "");
        const orders = await fetchUserOrders();
        const recent = orders.filter(o => o.product_category === pendingOrder.product_category).map(o => ({ ...o, player_id: playerOf(o.product_details) }));
        if (findRecentDuplicate(recent, pendingOrder.package_name, playerOf(pendingOrder.product_details))) {
          setDuplicateWarning(true);
          return;
        }
      } catch {
        toast.error("Could not check your recent orders. Please try again.");
        return;
      } finally { setCheckingDuplicate(false); }
    }
    if (currentMethod === "wallet") {
      if (!enoughCredits) {
        toast.error(
          `Insufficient wallet balance. You have Rs. ${balance.toLocaleString()} but need Rs. ${amount.toLocaleString()}. Please select QR Pay.`
        );
        return;
      }
      onUseCredits();
      return;
    }
    if (!qrEnabled) return;
    await startDirectPayment();
  };

  // Payment method options: QR Pay left, Wallet Pay right
  const options = [
    {
      id: "direct" as const,
      label: "QR Pay",
      hint: "Instant QR Payment",
      icon: QrCode,
    },
    {
      id: "wallet" as const,
      label: "Wallet Pay",
      hint: enoughCredits
        ? `Balance: Rs. ${balance.toLocaleString()}`
        : `Only Rs. ${balance.toLocaleString()} available`,
      icon: Wallet,
    },
  ];

  return (
    <div className="w-full space-y-2.5">
      {!qrEnabled && <p role="status" className="text-xs text-muted-foreground">{availability.isPending ? "Checking payment availability…" : availability.data?.message ?? "QR Pay is temporarily unavailable. Please use Wallet Pay."}</p>}
      {duplicateWarning && <div role="alert" className="border border-destructive/30 p-3 text-sm space-y-2"><p>You ordered this pack for this player in the last 10 minutes. Pay for another order?</p><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => { setDuplicateWarning(false); setDuplicateConfirmed(false); }}>Go back</Button><Button size="sm" onClick={() => { setDuplicateConfirmed(true); setDuplicateWarning(false); }}>Confirm another order</Button></div></div>}
      {/* Payment Method Selection: [ QR Pay ]  [ Wallet Pay ] */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 mb-1.5">
          Select Payment Method
        </p>
        <div className="grid grid-cols-2 gap-2">
          {options.filter(option => option.id !== "direct" || qrEnabled).map((option) => {
            const active = currentMethod === option.id;
            const disabled = option.id === "wallet" && !enoughCredits;
            const Icon = option.icon;

            return (
              <Button
                key={option.id}
                type="button"
                onClick={() => handleSelectMethod(option.id)}
                disabled={disabled || busy || redirecting}
                className={cn(
                  "relative h-auto flex items-center gap-2.5 p-2.5 sm:p-3 rounded-2xl border text-left transition-all duration-200",
                  disabled && "opacity-45 cursor-not-allowed",
                  active
                    ? option.id === "direct"
                      ? "border-blue-400/80 bg-blue-500/15 text-blue-200 shadow-[0_0_18px_rgba(59,130,246,0.3)] ring-1 ring-blue-400/50"
                      : "border-purple-400/80 bg-purple-500/15 text-purple-200 shadow-[0_0_18px_rgba(168,85,247,0.3)] ring-1 ring-purple-400/50"
                    : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05] text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl transition-colors",
                    active
                      ? option.id === "direct"
                        ? "bg-blue-500/25 text-blue-300"
                        : "bg-purple-500/25 text-purple-300"
                      : "bg-white/5 text-muted-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={cn(
                        "block text-xs sm:text-sm font-bold leading-tight",
                        active ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {option.label}
                    </span>
                    {active && (
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px]">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <span className="block truncate text-[10px] text-muted-foreground mt-0.5">
                    {option.hint}
                  </span>
                </div>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Primary CTA Action Button */}
      <Button
        onClick={handlePrimary}
        disabled={busy || redirecting || checkingDuplicate || duplicateWarning || (currentMethod === "wallet" && !enoughCredits)}
        className="btn-cta h-12 w-full rounded-2xl text-xs sm:text-sm font-bold transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 shadow-lg"
      >
        {busy || redirecting || checkingDuplicate ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {checkingDuplicate ? "Checking recent orders…" : redirecting ? "Generating payment QR..." : "Placing your order..."}
          </>
        ) : currentMethod === "wallet" ? (
          <>
            <Wallet className="mr-2 h-4 w-4" /> Pay with Wallet Pay · Rs. {amount.toLocaleString()}
          </>
        ) : (
          <>
            <QrCode className="mr-2 h-4 w-4" /> Pay with QR Pay · Rs. {amount.toLocaleString()}
          </>
        )}
      </Button>

      {/* Security note */}
      <p className="flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] text-muted-foreground/80">
        <ShieldCheck className="h-3.5 w-3.5 text-primary" />
        {currentMethod === "wallet"
          ? "Wallet balance deducted securely & instantly"
          : "Instant QR verification · Fonepay / eSewa / Khalti"}
      </p>
    </div>
  );
};
