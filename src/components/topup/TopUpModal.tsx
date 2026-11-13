import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Wallet,
  QrCode,
  X,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveBalance } from "@/hooks/useLiveBalance";
import { toast } from "sonner";
import {
  createPayment,
  type CreatedPayment,
} from "@/lib/paymentApi";
import { cn } from "@/lib/utils";
import { PaymentQRModal } from "@/components/payments/PaymentQRModal";
import { generateUniqueOrderId, registerOrderMapping } from "@/lib/orderIdService";

interface TopUpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const QUICK_AMOUNTS = [
  { value: 100, label: "Rs. 100" },
  { value: 300, label: "Rs. 300" },
  { value: 500, label: "Rs. 500" },
  { value: 1000, label: "Rs. 1,000" },
  { value: 2000, label: "Rs. 2,000" },
];

export const TopUpModal = ({ open, onOpenChange, onSuccess }: TopUpModalProps) => {
  const { user, refreshProfile } = useAuth();
  const { balance, fetchNow } = useLiveBalance();

  const [amount, setAmount] = useState<string>("500");
  const [loading, setLoading] = useState(false);
  const [payment, setPayment] = useState<CreatedPayment | null>(null);
  const [universalOrderId, setUniversalOrderId] = useState<string>("");
  const [showQrModal, setShowQrModal] = useState(false);
  const [newBalance, setNewBalance] = useState<number | undefined>(undefined);

  const prevOpenRef = useRef(false);
  const isSubmittingRef = useRef(false);

  // Initialize only on fresh opening
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setAmount("500");
      setLoading(false);
      setPayment(null);
      setUniversalOrderId("");
      setShowQrModal(false);
      isSubmittingRef.current = false;
      fetchNow().catch(() => undefined);
    }
    prevOpenRef.current = open;
  }, [open, fetchNow]);

  const handleClose = () => {
    onOpenChange(false);
    setShowQrModal(false);
    isSubmittingRef.current = false;
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === "") {
      setAmount("");
      return;
    }
    const digitsOnly = raw.replace(/\D/g, "");
    if (!digitsOnly) {
      setAmount("");
      return;
    }
    const cleanDigits = digitsOnly.replace(/^0+(?=\d)/, "");
    const num = Number(cleanDigits);
    if (num > 100000) {
      setAmount("100000");
      return;
    }
    setAmount(cleanDigits);
  };

  const amountNum = parseInt(amount, 10) || 0;
  const isValidAmount = amountNum >= 1 && amountNum <= 100000;

  // Generate payment and open unified QR modal with a guaranteed unique BGXXXXXX Order ID
  const handleContinueToPayment = async () => {
    if (!user) {
      toast.error("Please log in to add balance to your wallet");
      return;
    }
    if (!isValidAmount) {
      toast.error("Please enter a valid amount (minimum Rs. 1, maximum Rs. 100,000)");
      return;
    }
    if (isSubmittingRef.current || loading) return;
    isSubmittingRef.current = true;
    setLoading(true);

    try {
      // 1. Obtain unique universal Order ID first (BGXXXXXX)
      const uniqueId = await generateUniqueOrderId();
      setUniversalOrderId(uniqueId);

      // 2. Start payment session with the exact Order ID as Remarks
      const result = await createPayment({
        amount: amountNum,
        purpose: "topup",
        mode: "seamless",
        orderId: uniqueId,
        remarks: uniqueId,
      });

      if (result.success && result.payment) {
        // 3. Atomically associate the universal Order ID with the payment session
        await registerOrderMapping(result.payment.order_id, uniqueId);
        setPayment(result.payment);
        setShowQrModal(true);
      } else {
        toast.error(result.error || "Could not generate payment. Please try again.");
      }
    } catch (error: any) {
      console.error("Error creating payment:", error);
      toast.error(error.message || "Failed to start payment.");
    } finally {
      setLoading(false);
      isSubmittingRef.current = false;
    }
  };

  // Callback to regenerate new QR session if 5-minute timer expires
  const handleRegenerateQR = async () => {
    const result = await createPayment({
      amount: amountNum,
      purpose: "topup",
      mode: "seamless",
      orderId: universalOrderId,
      remarks: universalOrderId,
    });
    if (result.success && result.payment) {
      await registerOrderMapping(result.payment.order_id, universalOrderId);
      setPayment(result.payment);
      return {
        orderId: universalOrderId,
        paymentOrderId: result.payment.order_id,
        qrPayload: result.payment.qr_payload,
        amount: result.payment.amount,
        remarks: universalOrderId,
      };
    }
    return null;
  };

  // Called when QR payment verification completes successfully
  const handlePaymentSuccess = async () => {
    await refreshProfile().catch(() => undefined);
    const fresh = await fetchNow().catch(() => balance + amountNum);
    setNewBalance(fresh);
    onSuccess?.();
    toast.success(`Rs. ${amountNum.toLocaleString()} added to your wallet!`);
  };

  return (
    <>
      {/* 1. AMOUNT SELECTION DIALOG */}
      <Dialog
        open={open && !showQrModal}
        onOpenChange={(v) => {
          if (!v) handleClose();
        }}
      >
        <DialogContent
          className="max-w-[520px] w-[95vw] bg-[#070d19]/95 backdrop-blur-2xl border border-cyan-500/30 rounded-3xl p-5 sm:p-6 shadow-[0_0_50px_rgba(6,182,212,0.18)] text-white overflow-hidden max-h-[92vh] flex flex-col focus:outline-none [&>button:last-child]:hidden"
        >
          {/* TOP HEADER */}
          <div className="flex items-center justify-between pb-1 shrink-0">
            <div className="flex items-center gap-3">
              {/* Wallet Icon in Cyan Glass Box */}
              <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-cyan-950/50 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-inner">
                <Wallet className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-400" />
              </div>

              {/* Title & Dynamic Current Balance */}
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-none">
                  Add Balance
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
                  Current Balance:{" "}
                  <span className="text-cyan-400 font-bold">
                    Rs. {balance?.toLocaleString() || 0}
                  </span>
                </p>
              </div>
            </div>

            {/* Single Close Button */}
            <button
              type="button"
              onClick={handleClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="overflow-y-auto pr-1 space-y-4 sm:space-y-4.5 mt-3">
            {/* PAYMENT INFORMATION CARD */}
            <div className="rounded-2xl bg-gradient-to-r from-cyan-950/40 via-[#0a1426]/80 to-[#070d19]/90 border border-cyan-500/30 p-4 sm:p-4.5 flex items-center gap-3.5 sm:gap-4 shadow-sm">
              <div className="h-12 w-12 sm:h-13 sm:w-13 rounded-xl bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                <QrCode className="w-6 h-6 sm:w-7 sm:h-7 text-cyan-400" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-white font-bold text-sm sm:text-base leading-tight">
                  Instant QR Payment
                </h3>
                <p className="text-slate-200 text-xs sm:text-sm font-medium mt-0.5">
                  Scan → Pay → Balance Added Automatically
                </p>
                <p className="text-slate-400 text-[11px] sm:text-xs mt-1 leading-snug">
                  No screenshots required. Your payment is verified automatically.
                </p>
              </div>
            </div>

            {/* AMOUNT SECTION */}
            <div className="space-y-2">
              <label
                htmlFor="wallet-amount-input"
                className="text-white font-bold text-sm sm:text-base block"
              >
                Amount to Add
              </label>

              {/* Large Amount Input */}
              <div className="relative flex items-center h-13 sm:h-14 w-full bg-[#050914] border border-cyan-500/30 focus-within:border-cyan-400 rounded-xl px-4 transition-all focus-within:ring-1 focus-within:ring-cyan-400/40 shadow-inner">
                <span className="text-base sm:text-lg font-bold text-cyan-400 select-none mr-2.5">
                  Rs.
                </span>
                <input
                  id="wallet-amount-input"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={handleAmountChange}
                  className="w-full bg-transparent text-base sm:text-lg font-semibold text-white placeholder:text-slate-500 placeholder:font-normal outline-none border-none p-0"
                />
                {amount && (
                  <button
                    type="button"
                    onClick={() => setAmount("")}
                    className="text-slate-400 hover:text-white p-1 rounded-md cursor-pointer"
                    title="Clear amount"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-400 font-normal">
                Rs. 1 = Rs. 1 Balance
              </p>
            </div>

            {/* QUICK AMOUNT */}
            <div className="space-y-2">
              <span className="text-xs sm:text-sm font-medium text-slate-400 block">
                Quick Amount
              </span>
              <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
                {QUICK_AMOUNTS.map((item) => {
                  const isSelected = amountNum === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setAmount(String(item.value))}
                      className={cn(
                        "h-10 sm:h-11 rounded-xl text-xs sm:text-sm font-semibold transition-all border flex items-center justify-center cursor-pointer select-none",
                        isSelected
                          ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.35)]"
                          : "bg-[#050914] border-cyan-500/20 text-white hover:border-cyan-500/50 hover:bg-cyan-950/20"
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PAYMENT SUMMARY */}
            {amountNum > 0 && (
              <div className="rounded-2xl bg-[#050914]/90 border border-cyan-500/20 p-4 sm:p-4.5 space-y-3 shadow-inner">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-lg bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                    <Wallet className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-white">
                    Payment Summary
                  </h4>
                </div>

                <div className="space-y-2 pt-1 text-xs sm:text-sm">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Amount</span>
                    <span className="font-semibold text-white">
                      Rs. {amountNum.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Balance Added</span>
                    <span className="font-bold text-cyan-400">
                      Rs. {amountNum.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Product</span>
                    <span className="font-medium text-slate-200">
                      Wallet Load
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-300 pt-1 border-t border-white/5">
                    <span className="text-slate-400">Payment Method</span>
                    <span className="font-medium text-white flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-cyan-400" />
                      QR Payment
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* BOTTOM ACTIONS */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="flex-1 h-12 rounded-xl border border-cyan-500/40 bg-[#050914] hover:bg-slate-900 text-cyan-400 font-bold text-sm transition-all cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleContinueToPayment}
                disabled={loading || !isValidAmount}
                className="flex-1 h-12 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 font-black text-sm shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                    <span>Generating QR...</span>
                  </>
                ) : (
                  "Continue to Payment"
                )}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 2. REUSABLE BABA GAMING STORE QR PAYMENT MODAL */}
      {payment && (
        <PaymentQRModal
          open={showQrModal}
          onOpenChange={(isOpen) => {
            setShowQrModal(isOpen);
            if (!isOpen) onOpenChange(false);
          }}
          orderId={universalOrderId}
          paymentOrderId={payment.order_id}
          amount={payment.amount}
          qrPayload={payment.qr_payload}
          remarks={universalOrderId}
          isWalletTopup={true}
          itemTitle="Wallet Balance Load"
          newBalance={newBalance}
          onPaid={handlePaymentSuccess}
          onRegenerateQR={handleRegenerateQR}
        />
      )}
    </>
  );
};

export default TopUpModal;
