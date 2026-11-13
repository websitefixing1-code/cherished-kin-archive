import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "@/lib/router-compat";
import { ArrowLeft, Check, Clock, Loader2, Receipt, ShieldCheck, XCircle, ChevronRight, LifeBuoy, RotateCcw, Download, ClipboardList, FileText, Package, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getPayment,
  getPaymentStatus,
  type PaymentRecord,
  type PaymentStatus,
  embedRemarksInQrPayload,
} from "@/lib/paymentApi";
import { decidePostPaymentAction } from "@/lib/directCheckout";
import { clearPendingOrder, getPendingOrder, getPendingOrderAsync, checkOrderPlacedInDb, markOrderPlaced, wasOrderPlaced } from "@/lib/pendingOrder";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { QRCodeCanvas } from "qrcode.react";
import { OrderConfirmation } from "@/components/payments/OrderConfirmation";
import { getUniversalOrderId } from "@/lib/orderIdService";
import { BRAND_LOGO } from "@/config/brand";

type OrderState = "idle" | "placing" | "placed" | "error";

const PaymentPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [status, setStatus] = useState<PaymentStatus>("PENDING");
  const [loading, setLoading] = useState(true);
  const [orderState, setOrderState] = useState<OrderState>("idle");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [checkDelayed, setCheckDelayed] = useState(false);
  const [clockNow, setClockNow] = useState(Date.now());
  const placingRef = useRef(false);
  const qrRef = useRef<HTMLDivElement>(null);
  const [pending] = useState(() => orderId ? getPendingOrder(orderId) : null);

  const finishOrder = useCallback(async () => {
    if (!orderId || placingRef.current) return;
    placingRef.current = true;
    await refreshProfile().catch(() => undefined);
    const waiting = getPendingOrder(orderId) ?? (await getPendingOrderAsync(orderId));
    // Direct payments: the order is created server-side when the payment completes.
    // Never place a wallet (credit) order here — that would charge the wallet too.
    for (let attempt = 0; attempt < 10; attempt++) {
      const recorded = wasOrderPlaced(orderId) || (await checkOrderPlacedInDb(orderId));
      const action = decidePostPaymentAction({ paymentStatus: "SUCCESS", orderRecorded: recorded });
      if (action === "placed") {
        markOrderPlaced(orderId);
        clearPendingOrder();
        setOrderNumber(waiting?.order.order_number ?? orderId);
        setOrderState("placed");
        return;
      }
      if (!waiting) { setOrderState("idle"); return; }
      setOrderState("placing");
      await new Promise((r) => setTimeout(r, 3000));
    }
    setOrderError("Payment received. Your order is still being confirmed — please check My Orders shortly or contact support with this order ID.");
    setOrderState("error");
  }, [orderId, refreshProfile]);

  useEffect(() => {
    if (!orderId) { setLoading(false); return; }
    let stopped = false;
    let timer: number | undefined;
    const tick = async () => {
      let record = await getPayment(orderId);
      if (stopped) return true;
      if (record) { setPayment(record); setStatus(record.payment_status); }
      const live = await getPaymentStatus(orderId);
      if (stopped) return true;
      if (!record && live) {
        record = {
          id: orderId,
          order_id: orderId,
          user_id: null,
          purpose: pending?.order ? "product" : "topup",
          product_name: pending?.productLabel || null,
          amount: live.amount,
          remarks: null,
          payment_status: live.status,
          qr_scanned: live.qr_scanned,
          qr_scanned_at: null,
          qr_payload: null,
          payment_url: null,
          provider_reference: null,
          failure_reason: null,
          expires_at: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          completed_at: null,
        };
        setPayment(record);
      }
      const current = live?.status ?? record?.payment_status;
      if (live) setStatus(live.status);
      setCheckDelayed(!live || Boolean(live.provider_unreachable));
      setLoading(false);
      if (current === "SUCCESS") { await finishOrder(); return true; }
      return current === "FAILED";
    };
    void tick().then((done) => { if (!done && !stopped) timer = window.setInterval(() => void tick(), 4000); });
    return () => { stopped = true; if (timer) window.clearInterval(timer); };
  }, [orderId, finishOrder, pending]);

  const amount = Number(payment?.amount ?? pending?.order.price ?? 0);
  const actualOrderNumber = getUniversalOrderId(orderNumber || pending?.order.order_number || payment?.order_id) || "—";
  const product = payment?.product_name || pending?.productLabel || "Your order";
  const packageName = pending?.order.package_name || product;
  const playerUid = pending?.order.product_details?.uid || pending?.order.product_details?.player_id || pending?.order.product_details?.user_id;
  const isDirectProductPayment = Boolean(payment && (payment.purpose === "product" || pending?.order));
  const expiresAt = payment
    ? payment.expires_at
      ? new Date(payment.expires_at).getTime()
      : new Date(payment.created_at).getTime() + 300_000
    : null;
  const secondsRemaining = expiresAt && Number.isFinite(expiresAt)
    ? Math.max(0, Math.floor((expiresAt - clockNow) / 1000))
    : null;
  const formattedRemaining = secondsRemaining === null
    ? null
    : `${String(Math.floor(secondsRemaining / 60)).padStart(2, "0")}:${String(secondsRemaining % 60).padStart(2, "0")}`;

  useEffect(() => {
    if (!isDirectProductPayment || !expiresAt || status === "SUCCESS" || status === "FAILED") return;
    const interval = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [isDirectProductPayment, expiresAt, status]);

  const handleDownloadQr = () => {
    if (!payment?.qr_payload) return;
    if (/^(data:image|https?:)/i.test(payment.qr_payload)) {
      const link = document.createElement("a");
      link.href = payment.qr_payload;
      link.download = `BabaGaming-${payment.order_id}-QR.png`;
      link.click();
      return;
    }
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `BabaGaming-${payment.order_id}-QR.png`;
    link.click();
  };
  
  const isSuccess = status === "SUCCESS" && orderState !== "error";
  const isPlacing = status === "SUCCESS" && orderState === "placing";
  const isPlaced = status === "SUCCESS" && orderState === "placed";
  const isFailed = status === "FAILED" || orderState === "error";

  const title = isPlaced ? "Your order has been" : isPlacing ? "Payment received" : isFailed ? "Payment not completed" : "Waiting for payment";
  const accentTitle = isPlaced ? "successfully submitted" : isPlacing ? "placing your order" : isFailed ? "please try again" : "confirmation";

  const showConfirmation = !loading && !!payment && status === "SUCCESS" && (isPlaced || (orderState === "idle" && !pending?.order));
  if (showConfirmation && payment) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center p-3 sm:p-6 relative overflow-hidden">
        <div className="fixed inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,hsl(var(--secondary)/0.15),transparent)]" aria-hidden="true" />
        <main className="relative z-10 mx-auto w-full max-w-4xl py-6 sm:py-10">
          <section className="rounded-[32px] border-[1.5px] border-primary/40 bg-gradient-to-b from-popover to-card px-4 py-7 shadow-2xl sm:rounded-[40px] sm:px-8 sm:py-10">
            <OrderConfirmation
              orderId={actualOrderNumber}
              paymentId={payment.order_id}
              reference={payment.provider_reference}
              purpose={payment.purpose}
              product={product}
              packageName={packageName}
              playerUid={playerUid ? String(playerUid) : null}
              amount={amount}
              paidAt={payment.completed_at || payment.updated_at || payment.created_at}
              onViewOrder={() => navigate("/dashboard")}
              onDashboard={() => navigate("/dashboard")}
              onHome={() => navigate("/")}
            />
          </section>
        </main>
      </div>
    );
  }

  if (isDirectProductPayment && payment) {
    const qrIsImage = /^(data:image|https?:)/i.test(payment.qr_payload || "");
    const detailItem = pending?.order.package_name || product;

    return (
      <div className="direct-payment-screen">
        <main className="direct-payment-page">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Back to store"
            className="direct-page-close"
            onClick={() => navigate(-1)}
          >
            <X className="h-5 w-5" />
          </Button>

          <header className="direct-page-header">
            <div className="direct-page-logo-shell">
              <img src={BRAND_LOGO} alt="Baba Gaming Store" className="direct-page-logo" />
            </div>
            <h1>Qr Payment</h1>
            <p>Scan From Any Nepali Wallet Like eSewa, Khalti Or Mobile Banking Apps.</p>
          </header>

          {isFailed ? (
            <div className="direct-page-error" role="status">
              <XCircle className="h-7 w-7 shrink-0" />
              <div>
                <p className="font-bold">Payment not completed</p>
                <p>{orderError || friendlyFailure(payment.failure_reason)}</p>
              </div>
            </div>
          ) : status === "SUCCESS" ? (
            <div className="direct-page-processing" role="status">
              {isPlaced ? <Check className="h-7 w-7" /> : <Loader2 className="h-7 w-7 animate-spin" />}
              <div>
                <p className="font-bold">{isPlaced ? "Order submitted" : "Payment received"}</p>
                <p>{isPlaced ? "Your order is now visible in your order history." : "We're confirming your order now."}</p>
              </div>
            </div>
          ) : payment.qr_payload ? (
            <div className="direct-page-qr-area">
              <div ref={qrRef} className="direct-page-qr-frame">
                {qrIsImage ? (
                  <img src={payment.qr_payload} alt="Scan to pay" />
                ) : (
                  <QRCodeCanvas
                    value={embedRemarksInQrPayload(payment.qr_payload, actualOrderNumber)}
                    size={248}
                    level="M"
                    includeMargin={false}
                    imageSettings={{
                      src: BRAND_LOGO,
                      height: 38,
                      width: 38,
                      excavate: true,
                    }}
                  />
                )}
              </div>
              <Button type="button" className="direct-page-download" onClick={handleDownloadQr}>
                <Download className="mr-2 h-4 w-4" /> Download QR
              </Button>
            </div>
          ) : (
            <div className="direct-page-qr-loading" role="status">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span>Preparing QR...</span>
            </div>
          )}

          <section className="direct-page-details" aria-label="Payment details">
            <div className="direct-page-detail-list">
              <div className="direct-page-detail-row">
                <span className="direct-page-detail-icon"><ClipboardList className="h-4 w-4" /></span>
                <div><span className="direct-page-label">Order ID:</span><strong>{actualOrderNumber}</strong></div>
              </div>
              <div className="direct-page-detail-row">
                <span className="direct-page-remarks-icon"><FileText className="h-4 w-4" /></span>
                <div>
                  <span className="direct-page-label">Remarks:</span>
                  <strong className="direct-page-remarks-value">{actualOrderNumber}<span>In QR</span></strong>
                </div>
              </div>
              <div className="direct-page-detail-row">
                <span className="direct-page-detail-icon"><Package className="h-4 w-4" /></span>
                <div>
                  <span className="direct-page-label">Purpose:</span>
                  <strong>{product}</strong>
                  <span className="direct-page-amount">{detailItem}{playerUid ? ` · UID ${playerUid}` : ""} · Rs. {amount.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <div className="direct-page-timer">
              <span className="direct-page-timer-icon"><Clock className="h-4 w-4" /></span>
              <div>
                <span className="direct-page-timer-label">{formattedRemaining ? "Qr Expire in :" : "Payment status"}</span>
                <strong>{formattedRemaining || (status === "SCANNED" ? "SCANNED" : "PENDING")}</strong>
              </div>
            </div>
          </section>

          {checkDelayed && !isFailed && (
            <p className="direct-page-status-note">Payment status is taking longer than usual to update. Please keep this page open.</p>
          )}
          {isFailed && (
            <Button type="button" variant="outline" className="direct-page-support" onClick={() => navigate("/help-support")}>
              <LifeBuoy className="mr-2 h-4 w-4" /> Contact support
            </Button>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-3 sm:p-6 relative overflow-hidden">
      {/* Ambient background */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,hsl(var(--secondary)/0.15),transparent)]" 
        aria-hidden="true" 
      />

      <main className="relative z-10 mx-auto flex w-full max-w-[440px] flex-col items-center py-4">
        <Button 
          variant="ghost" 
          className="mb-4 self-start text-primary hover:text-foreground transition-colors" 
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to store
        </Button>

        <section className="w-full bg-gradient-to-b from-popover to-card border-[1.5px] border-primary/40 rounded-[38px] sm:rounded-[42px] px-5 sm:px-7 pt-4 pb-6 sm:pb-7 flex flex-col shadow-2xl shadow-blue-950/30">
          {loading ? (
            <div className="flex min-h-[430px] flex-col items-center justify-center gap-3">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Checking your payment...</p>
            </div>
          ) : !payment ? (
            <div className="flex min-h-[430px] flex-col items-center justify-center gap-4 text-center">
              <XCircle className="h-16 w-16 text-destructive" />
              <p className="font-semibold text-foreground">We couldn't find this payment.</p>
              <Button 
                onClick={() => navigate("/dashboard")}
                className="btn-cta font-bold"
              >
                Go to dashboard
              </Button>
            </div>
          ) : (
            <>
              {/* 1. Top Center Indicator Pill */}
              <div className="w-full flex justify-center pt-1 pb-5 sm:pb-6">
                <div className="w-14 sm:w-16 h-[3.5px] sm:h-[4px] bg-gradient-to-r from-primary to-secondary rounded-full" />
              </div>

              {/* 2. Status Icon */}
              <div className="flex justify-center">
                {isPlaced ? (
                  <div className="w-[74px] h-[74px] sm:w-[80px] sm:h-[80px] rounded-full bg-foreground flex items-center justify-center relative cyan-badge-ring anim-step-1">
                    <svg className="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5.5 12.5L10 17L18.5 7.5" fill="none" stroke="hsl(var(--background))" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" className="anim-check-stroke" />
                    </svg>
                  </div>
                ) : (
                  <div className={cn(
                    "flex h-20 w-20 items-center justify-center rounded-full border-4",
                    isFailed ? "border-destructive/30 bg-destructive/10" : "border-primary/30 bg-primary/10"
                  )}>
                    {isPlacing ? (
                      <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    ) : isFailed ? (
                      <XCircle className="h-10 w-10 text-destructive" />
                    ) : (
                      <Clock className="h-10 w-10 text-primary animate-pulse" />
                    )}
                  </div>
                )}
              </div>

              {/* 3. Status Message */}
              <div className="mt-5 text-center anim-step-2">
                <h1 className="text-foreground font-bold text-[20px] sm:text-[22px] leading-tight tracking-[-0.01em]">{title}</h1>
                <p className={cn(
                  "mt-1 font-bold text-[20px] sm:text-[22px] leading-tight tracking-[-0.01em]",
                  isFailed ? "text-destructive" : "text-primary"
                )}>{accentTitle}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {isFailed ? (orderError || friendlyFailure(payment.failure_reason)) : 
                   isPlaced ? "Your order is now visible in your order history." :
                   isPlacing ? "Your payment is confirmed. We're creating your order now." :
                   checkDelayed ? "We couldn't confirm your payment right now. Your payment status is being checked. Please wait a moment and try again if needed." :
                   payment.qr_scanned ? "QR scanned. Please confirm the payment in your app. This page updates by itself." :
                   "Scan the QR below. This page updates automatically after payment."}
                </p>
              </div>

              {/* Self QR from the Seamless JSON API */}
              {!isSuccess && !isFailed && payment.qr_payload && (
                <div className="mt-6 flex flex-col items-center gap-3 anim-step-3">
                  <div className="rounded-3xl border border-primary/30 bg-foreground p-4 shadow-lg">
                    {/^(data:image|https?:)/i.test(payment.qr_payload) ? (
                      <img src={payment.qr_payload} alt="Scan to pay" width={220} height={220} className="h-[220px] w-[220px]" />
                    ) : (
                      <QRCodeCanvas
                        value={embedRemarksInQrPayload(payment.qr_payload, actualOrderNumber)}
                        size={220}
                        level="M"
                      />
                    )}
                  </div>
                  <p className="text-center text-xs text-muted-foreground">
                    Scan with Fonepay, eSewa, Khalti or your bank app. Pay exactly Rs {amount.toLocaleString()}.
                  </p>
                  {payment.qr_scanned && (
                    <p className="text-xs font-semibold text-primary">QR scanned — confirm the payment in your app.</p>
                  )}
                </div>
              )}

              {/* 4. Order Details Box */}
              <div className="mt-6 sm:mt-7 border border-primary/30 rounded-[26px] sm:rounded-[28px] bg-card/90 backdrop-blur-xs overflow-hidden anim-step-3 shadow-inner">
                <Row label="Order ID" value={actualOrderNumber} />
                <Row label="Payment Remarks" value={actualOrderNumber} />
                <Row label="Payment Method" value={payment.purpose === "topup" ? "QR Pay (Wallet Top-up)" : "QR Pay"} />
                <Row label="Date & Time" value={new Date(payment.created_at).toLocaleString()} />
                <Row label="Product / Item" value={product} />
                <Row label="Selected Package" value={packageName} />
                {playerUid && <Row label="Player UID" value={String(playerUid)} />}
                <Row label="Total Paid" value={`Rs ${amount.toLocaleString()}`} last />
              </div>

              {/* 5. Live Status Banner */}
              <div className="mt-5 p-4 rounded-[22px] border border-primary/20 bg-card/70 flex items-center gap-3">
                <div className={cn(
                  "w-9 h-9 rounded-full flex items-center justify-center shrink-0",
                  isPlaced ? "bg-[#26F7FD]/15 text-primary" : isFailed ? "bg-destructive/15 text-destructive" : "bg-[#26F7FD]/15 text-primary"
                )}>
                  {isPlaced ? <Check className="w-5 h-5" /> : isFailed ? <XCircle className="w-5 h-5" /> : <Clock className="w-5 h-5 animate-spin" style={{ animationDuration: '4s' }} />}
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {isPlaced ? "Order submitted" : isPlacing ? "Creating order" : isFailed ? "Payment closed" : "Payment verification"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isPlaced ? "Received and verified" : isPlacing ? "Processing your request..." : isFailed ? "No order was placed" : "Secure status check in progress"}
                  </p>
                </div>
              </div>

              {/* 6. Action Buttons */}
              <div className="mt-5 space-y-2.5 anim-step-4">
                <Button
                  type="button"
                  onClick={() => (isSuccess ? navigate("/dashboard") : isFailed ? navigate(-1) : navigate("/"))}
                  className="btn-cta h-12 w-full rounded-[18px] text-[15px] font-bold sm:text-[16px]"
                >
                  {isPlaced ? (
                    <>
                      <ChevronRight className="w-5 h-5 stroke-[2.75] text-primary-foreground shrink-0 -mr-0.5" />
                      <span>Go to my order</span>
                    </>
                  ) : (
                    <>
                      {isFailed ? <RotateCcw className="w-5 h-5 text-primary-foreground" /> : <Receipt className="w-5 h-5 text-primary-foreground" />}
                      <span>{isFailed ? "Try again" : "Back to store"}</span>
                    </>
                  )}
                </Button>
                {(isFailed || checkDelayed) && (
                  <Button type="button" variant="outline" onClick={() => navigate("/help-support")} className="h-11 w-full rounded-[18px] font-semibold">
                    <LifeBuoy className="mr-2 h-4 w-4" /> Contact support
                  </Button>
                )}
                {(isFailed || checkDelayed) && (
                  <p className="text-center text-[11px] text-muted-foreground">Share your Order ID <span className="font-semibold text-foreground">{payment.order_id}</span> with support.</p>
                )}
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Payment verified on our servers
                </p>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
};

const failureText: Record<string, string> = {
  expired: "This payment expired before it was completed. No money was taken. Please start a new payment.",
  cancelled: "The payment was cancelled. No money was taken and no credits were added.",
  provider_failed: "Your bank or wallet app did not complete the payment. No credits were added. Please try again.",
  gateway_timeout: "We couldn't reach the payment service. No money was taken. Please try again in a moment.",
  gateway_error: "The payment service had a problem creating your QR. No money was taken. Please try again.",
  no_qr_returned: "We couldn't create your payment QR. No money was taken. Please try again.",
  not_configured: "Payments are temporarily unavailable. Please try again later or contact support.",
  duplicate_request: "This payment was replaced by a newer one. Please use the latest payment or start again.",
};
const friendlyFailure = (reason: string | null) => {
  if (!reason) return "The payment was not completed. No credits were added. Please try again.";
  if (reason.startsWith("amount_mismatch")) return "The amount paid did not match this order. Please contact support with your Order ID so we can help.";
  return failureText[reason] ?? "The payment was not completed. No credits were added. Please try again or contact support.";
};
const friendlyOrderError = (error: unknown) => {
  const msg = error instanceof Error ? error.message : String((error as { message?: string })?.message ?? "");
  if (/insufficient|not enough/i.test(msg)) return "Your payment was added to your wallet, but it wasn't enough for this order. Please check your balance and try again.";
  if (/no longer available/i.test(msg)) return "Your payment was added to your wallet, but this package is no longer available. Please choose again.";
  return "Your payment was received and added to your wallet, but we couldn't place the order automatically. Please place it again from your wallet or contact support.";
};

const Row = ({ label, value, last = false }: { label: string; value: string; last?: boolean }) => (
  <div className={cn("flex items-center justify-between gap-4 py-3 sm:py-3.5 px-4 sm:px-5", !last && "border-b border-primary/15")}>
    <span className="text-muted-foreground text-[14px] sm:text-[15px] font-normal tracking-wide">{label}</span>
    <span className="max-w-[62%] break-words text-right text-[14px] sm:text-[15px] font-semibold text-foreground tabular-nums">{value}</span>
  </div>
);

export default PaymentPage;
