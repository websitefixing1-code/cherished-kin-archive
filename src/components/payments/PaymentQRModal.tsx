import { useState, useEffect, useRef, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Download,
  ClipboardList,
  Package,
  Wallet,
  Clock,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  X,
  Loader2,
  FileText,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { BRAND_LOGO } from "@/config/brand";
import {
  getPaymentStatus,
  type PaymentStatus,
  embedRemarksInQrPayload,
} from "@/lib/paymentApi";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface PaymentQRModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: string;
  paymentOrderId?: string;
  amount: number;
  qrPayload: string | null;
  remarks?: string;
  itemTitle?: string;
  packageTitle?: string;
  quantity?: number;
  isWalletTopup?: boolean;
  newBalance?: number;
  onPaid: () => void;
  onFailed?: () => void;
  onRegenerateQR?: () => Promise<{
    orderId: string;
    paymentOrderId?: string;
    qrPayload: string | null;
    amount?: number;
    remarks?: string;
  } | null>;
}

export const PaymentQRModal = ({
  open,
  onOpenChange,
  orderId: initialOrderId,
  paymentOrderId: initialPaymentOrderId,
  amount: initialAmount,
  qrPayload: initialQrPayload,
  remarks: initialRemarks,
  itemTitle,
  packageTitle,
  quantity = 1,
  isWalletTopup = false,
  newBalance,
  onPaid,
  onFailed,
  onRegenerateQR,
}: PaymentQRModalProps) => {
  const [orderId, setOrderId] = useState(initialOrderId);
  const [paymentOrderId, setPaymentOrderId] = useState(
    initialPaymentOrderId || initialOrderId
  );
  const [amount, setAmount] = useState(initialAmount);
  const [remarks, setRemarks] = useState(initialRemarks || initialOrderId);
  const [qrPayload, setQrPayload] = useState(() => {
    const rem = initialRemarks || initialOrderId;
    return initialQrPayload
      ? embedRemarksInQrPayload(initialQrPayload, rem)
      : initialQrPayload;
  });
  const [status, setStatus] = useState<PaymentStatus>("PENDING");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  // 5-Minute Timer (starts at exactly 05:00 = 300 seconds)
  const [secondsRemaining, setSecondsRemaining] = useState(300);
  const [isExpired, setIsExpired] = useState(false);

  const qrCanvasRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const pollRef = useRef<number | null>(null);
  const isSettledRef = useRef(false);
  const expiresAtRef = useRef<number>(Date.now() + 300 * 1000);

  // Sync with prop updates
  useEffect(() => {
    setOrderId(initialOrderId);
    setPaymentOrderId(initialPaymentOrderId || initialOrderId);
    setAmount(initialAmount);
    const activeRemarks = initialRemarks || initialOrderId;
    setRemarks(activeRemarks);
    setQrPayload(
      initialQrPayload
        ? embedRemarksInQrPayload(initialQrPayload, activeRemarks)
        : initialQrPayload
    );
  }, [initialOrderId, initialPaymentOrderId, initialAmount, initialQrPayload, initialRemarks]);

  // Reset & Start 5-Minute countdown on open
  useEffect(() => {
    if (open && initialOrderId) {
      isSettledRef.current = false;
      setIsSuccess(false);
      setIsExpired(false);
      setStatus("PENDING");
      expiresAtRef.current = Date.now() + 300 * 1000;
      setSecondsRemaining(300);

      // Start Countdown
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = window.setInterval(() => {
        const remaining = Math.max(
          0,
          Math.floor((expiresAtRef.current - Date.now()) / 1000)
        );
        setSecondsRemaining(remaining);
        if (remaining <= 0) {
          setIsExpired(true);
          if (timerRef.current) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
        }
      }, 1000);
    } else {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (pollRef.current) {
        window.clearInterval(pollRef.current);
        pollRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (pollRef.current) window.clearInterval(pollRef.current);
    };
  }, [open, initialOrderId]);

  // Real-time payment verification polling
  const checkPayment = useCallback(async () => {
    const targetPollId = paymentOrderId || orderId;
    if (!targetPollId || isSettledRef.current || isExpired) return;
    try {
      const res = await getPaymentStatus(targetPollId);
      if (!res) return;
      setStatus(res.status);

      if (res.status === "SUCCESS") {
        isSettledRef.current = true;
        setIsSuccess(true);
        if (pollRef.current) window.clearInterval(pollRef.current);
        if (timerRef.current) window.clearInterval(timerRef.current);
        toast.success("Payment verified successfully!");
        onPaid();
      } else if (res.status === "FAILED") {
        isSettledRef.current = true;
        if (pollRef.current) window.clearInterval(pollRef.current);
        if (timerRef.current) window.clearInterval(timerRef.current);
        toast.error("Payment failed or was canceled.");
        onFailed?.();
      }
    } catch (e) {
      console.warn("QR Payment check error:", e);
    }
  }, [paymentOrderId, orderId, isExpired, onPaid, onFailed]);

  useEffect(() => {
    if (!open || !orderId || isExpired || isSuccess) return;

    checkPayment();
    pollRef.current = window.setInterval(checkPayment, 3500);

    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current);
    };
  }, [open, orderId, isExpired, isSuccess, checkPayment]);

  const isImageQr = Boolean(
    qrPayload && /^(data:image|https?:)/i.test(qrPayload)
  );

  // Handle Download QR
  const handleDownloadQR = () => {
    if (isImageQr && qrPayload) {
      try {
        const link = document.createElement("a");
        link.href = qrPayload;
        link.download = `BabaGaming-${orderId || "Payment"}-QR.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("QR code downloaded successfully!");
        return;
      } catch (err) {
        console.error("QR download error:", err);
      }
    }
    const canvas = qrCanvasRef.current?.querySelector("canvas");
    if (!canvas) {
      toast.error("QR image is not ready yet.");
      return;
    }
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `BabaGaming-${orderId || "Payment"}-QR.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("QR code downloaded successfully!");
    } catch (err) {
      console.error("QR download error:", err);
      toast.error("Could not download QR code image.");
    }
  };

  // Regenerate new QR session when expired
  const handleRegenerate = async () => {
    if (!onRegenerateQR) {
      toast.error("Please re-open payment from your order or wallet.");
      return;
    }
    setIsRegenerating(true);
    try {
      const fresh = await onRegenerateQR();
      if (fresh) {
        setOrderId(fresh.orderId);
        if (fresh.paymentOrderId) setPaymentOrderId(fresh.paymentOrderId);
        const rem = fresh.remarks || fresh.orderId;
        setRemarks(rem);
        setQrPayload(
          fresh.qrPayload
            ? embedRemarksInQrPayload(fresh.qrPayload, rem)
            : fresh.qrPayload
        );
        if (fresh.amount) setAmount(fresh.amount);
        isSettledRef.current = false;
        setIsExpired(false);
        setIsSuccess(false);
        setStatus("PENDING");
        expiresAtRef.current = Date.now() + 300 * 1000;
        setSecondsRemaining(300);

        // Restart timer
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = window.setInterval(() => {
          const rem = Math.max(
            0,
            Math.floor((expiresAtRef.current - Date.now()) / 1000)
          );
          setSecondsRemaining(rem);
          if (rem <= 0) {
            setIsExpired(true);
            if (timerRef.current) {
              window.clearInterval(timerRef.current);
              timerRef.current = null;
            }
          }
        }, 1000);

        toast.success("Fresh QR generated! Valid for 5 minutes.");
      }
    } catch (err) {
      toast.error("Could not generate new QR code.");
    } finally {
      setIsRegenerating(false);
    }
  };

  // Format seconds to MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleClose = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className={cn(
          "max-w-[480px] sm:max-w-[500px] w-[95vw] rounded-3xl bg-gradient-to-b from-[#f0f6ff] via-[#f7faff] to-[#ffffff] border border-sky-100 shadow-[0_20px_60px_rgba(15,23,42,0.18)] p-5 sm:p-7 text-slate-900 overflow-hidden max-h-[95vh] flex flex-col focus:outline-none [&>button:last-child]:hidden",
          !isWalletTopup && "direct-payment-dialog"
        )}
      >
        {/* TOP RIGHT CLOSE ICON */}
        <button
          type="button"
          onClick={handleClose}
          className="direct-payment-close absolute right-4 top-4 text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-200/50 transition-colors cursor-pointer z-10"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* SUCCESS VIEW */}
        {isSuccess ? (
          <div className="direct-payment-success py-8 text-center space-y-5 animate-in zoom-in-95 duration-300">
            <div className="flex justify-center">
              <div className="h-20 w-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-lg border-2 border-emerald-400">
                <CheckCircle2 className="w-12 h-12 text-emerald-600" />
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-black text-slate-900">
                Payment Successful!
              </h3>
              <p className="text-sm font-semibold text-emerald-600 mt-1">
                Rs. {amount?.toLocaleString()} Paid Successfully
              </p>
              {isWalletTopup && newBalance !== undefined && (
                <p className="text-xs text-slate-500 mt-1">
                  Updated Wallet Balance:{" "}
                  <span className="font-bold text-slate-800">
                    Rs. {newBalance.toLocaleString()}
                  </span>
                </p>
              )}
            </div>

              <div className="direct-payment-success-details rounded-2xl bg-white border border-slate-200 p-4 max-w-xs mx-auto text-xs text-slate-600">
              <div className="flex justify-between py-1">
                <span>Order Reference:</span>
                <span className="font-mono font-bold text-slate-900">{orderId}</span>
              </div>
              <div className="flex justify-between py-1 border-t border-slate-100">
                <span>Status:</span>
                <span className="font-bold text-emerald-600">COMPLETED</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="direct-payment-success-button w-full h-12 rounded-xl bg-gradient-to-r from-[#0d1d36] to-[#122849] hover:from-[#132847] hover:to-[#1a3866] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="overflow-y-auto pr-1 flex flex-col items-center">
            {/* HEADER AREA */}
            <div className="flex flex-col items-center text-center w-full">
              {/* ORIGINAL BABA GAMING STORE LOGO IN CIRCLE */}
              <div className="flex justify-center">
                <div className="direct-payment-logo-shell w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-sky-300 shadow-md flex items-center justify-center bg-black ring-4 ring-sky-100/80">
                  <img
                    src={BRAND_LOGO}
                    alt="Baba Gaming Store"
                    className="direct-payment-logo w-full h-full object-cover select-none"
                  />
                </div>
              </div>

              {/* Title */}
              <h2 className="direct-payment-title text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2.5">
                Qr Payment
              </h2>

              {/* Subheader */}
              <p className="direct-payment-subtitle text-xs sm:text-sm text-slate-500 font-medium text-center mt-1 max-w-[340px] sm:max-w-[380px] mx-auto leading-relaxed">
                Scan From Any Nepali Wallet Like eSewa, Khalti Or Mobile Banking Apps.
              </p>
            </div>

            {/* QR CODE SECTION */}
            <div className="relative my-3.5">
              <div
                ref={qrCanvasRef}
                className={cn(
                  "direct-payment-qr rounded-3xl bg-white p-4 sm:p-5 border border-sky-200 shadow-[0_10px_35px_rgba(56,189,248,0.15)] flex flex-col items-center justify-center transition-all",
                  isExpired && "opacity-40 grayscale"
                )}
              >
                {qrPayload && isImageQr ? (
                  <img
                    src={qrPayload}
                    alt="Payment QR Code"
                    width={isWalletTopup ? 220 : 248}
                    height={isWalletTopup ? 220 : 248}
                    className={cn("object-contain rounded-xl select-none", isWalletTopup ? "w-[220px] h-[220px]" : "w-[248px] h-[248px]")}
                  />
                ) : qrPayload && qrPayload.length < 2000 ? (
                  <QRCodeCanvas
                    value={qrPayload}
                    size={isWalletTopup ? 220 : 248}
                    level="M"
                    includeMargin={false}
                    imageSettings={
                      qrPayload.length < 350
                        ? {
                            src: BRAND_LOGO,
                            height: 38,
                            width: 38,
                            excavate: true,
                          }
                        : undefined
                    }
                  />
                ) : (
                  <div className={cn("flex flex-col items-center justify-center text-slate-400", isWalletTopup ? "w-[220px] h-[220px]" : "w-[248px] h-[248px]")}>
                    <Loader2 className="w-10 h-10 animate-spin text-sky-500 mb-2" />
                    <span className="text-xs">Preparing QR...</span>
                  </div>
                )}
              </div>

              {/* EXPIRED OVERLAY */}
              {isExpired && (
                <div className="direct-payment-expired absolute inset-0 rounded-3xl bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center border-2 border-red-400 shadow-lg animate-in fade-in duration-200">
                  <div className="h-12 w-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-2">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-red-600">
                    QR Expired
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5 max-w-[200px]">
                    This QR code has expired after 5 minutes.
                  </p>
                  <button
                    type="button"
                    onClick={handleRegenerate}
                    disabled={isRegenerating}
                    className="direct-payment-regenerate mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    {isRegenerating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RotateCcw className="w-3.5 h-3.5" />
                    )}
                    <span>Generate New QR</span>
                  </button>
                </div>
              )}
            </div>

            {/* DOWNLOAD QR BUTTON */}
            {!isExpired && (
              <div className="mb-3.5">
                <button
                  type="button"
                  onClick={handleDownloadQR}
                  className="direct-payment-download h-10 sm:h-11 px-6 rounded-full bg-gradient-to-r from-[#0d1d36] to-[#122849] hover:from-[#132847] hover:to-[#1a3866] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-white" />
                  <span>Download QR</span>
                </button>
              </div>
            )}

            {/* PAYMENT INFORMATION CARD */}
            <div className="direct-payment-details w-full rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Left Column: Order ID & Product/Package */}
              <div className="space-y-2.5 min-w-0">
                {/* Order ID */}
                <div className="flex items-center gap-2.5">
                  <div className="direct-payment-detail-icon h-8 w-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-100">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="direct-payment-label text-[11px] text-slate-400 font-medium block leading-none">
                      Order ID:
                    </span>
                    <span className="direct-payment-value text-sm font-extrabold text-slate-900 tracking-tight">
                      {orderId || "—"}
                    </span>
                  </div>
                </div>

                {/* Remarks (Embedded in QR code) */}
                <div className="flex items-center gap-2.5">
                  <div className="direct-payment-remarks-icon h-8 w-8 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 border border-cyan-100">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="direct-payment-label text-[11px] text-slate-400 font-medium block leading-none">
                      Remarks:
                    </span>
                    <span className="direct-payment-remarks-value text-sm font-extrabold text-cyan-700 tracking-tight flex items-center gap-1.5">
                      {remarks || orderId || "—"}
                      <span className="direct-payment-qr-badge text-[10px] font-semibold text-cyan-600 bg-cyan-50 px-1.5 py-0.5 rounded border border-cyan-200">
                        In QR
                      </span>
                    </span>
                  </div>
                </div>

                {/* Item / Details */}
                <div className="flex items-center gap-2.5">
                  <div className="direct-payment-detail-icon h-8 w-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-100">
                    {isWalletTopup ? (
                      <Wallet className="w-4 h-4" />
                    ) : (
                      <Package className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="direct-payment-label text-[11px] text-slate-400 font-medium block leading-none">
                      {isWalletTopup ? "Purpose:" : "Item:"}
                    </span>
                    <span className="direct-payment-value text-sm font-bold text-slate-900 block leading-tight truncate">
                      {itemTitle || (isWalletTopup ? "Wallet Balance Load" : "Game Top-Up")}
                    </span>
                    {packageTitle ? (
                      <span className="direct-payment-package text-[11px] text-slate-500 font-medium block leading-tight">
                        ({packageTitle} {quantity ? `× ${quantity}` : ""})
                      </span>
                    ) : isWalletTopup ? (
                      <span className="direct-payment-amount text-[11px] text-sky-600 font-semibold block leading-tight">
                        Amount: Rs. {amount?.toLocaleString()}
                      </span>
                    ) : (
                      <span className="direct-payment-amount text-[11px] text-sky-600 font-semibold block leading-tight">
                        Amount: Rs. {amount?.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: QR Expiration Timer Card */}
              <div
                className={cn(
                  "direct-payment-timer rounded-2xl border p-2.5 sm:p-3 flex items-center gap-2.5 shrink-0 self-start sm:self-center transition-all",
                  isExpired
                    ? "bg-red-50 border-red-200"
                    : secondsRemaining <= 60
                    ? "bg-red-50/90 border-red-300 animate-pulse"
                    : "bg-red-50/70 border-red-100"
                )}
              >
                <div className="direct-payment-timer-icon h-8 w-8 rounded-full bg-white text-red-500 flex items-center justify-center shrink-0 shadow-xs border border-red-100">
                  <Clock className="w-4 h-4 text-red-500" />
                </div>
                <div>
                  <span className="direct-payment-timer-label text-[11px] font-semibold text-red-600 block leading-none">
                    Qr Expire in :
                  </span>
                  <span className="direct-payment-timer-value text-base sm:text-lg font-extrabold text-red-600 tracking-wider font-mono">
                    {formatTime(secondsRemaining)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PaymentQRModal;
