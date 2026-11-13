import { useCallback, useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle, Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import {
  defaultPaymentPageSettings,
  getPaymentPageSettings,
  getPaymentStatus,
  type CreatedPayment,
  type PaymentPageSettings,
  type PaymentStatus,
  embedRemarksInQrPayload,
} from "@/lib/paymentApi";

interface PaymentQRViewProps {
  payment: CreatedPayment;
  onPaid: () => void;
  onFailed?: () => void;
  onCancel?: () => void;
  paidButtonLabel?: string;
  autoConfirming?: boolean;
}

const qrSizes: Record<string, number> = { small: 160, medium: 208, large: 256 };

/** Shared QR + live status view used by the payment page and direct product checkout. */
export const PaymentQRView = ({
  payment,
  onPaid,
  onFailed,
  onCancel,
  paidButtonLabel,
  autoConfirming = false,
}: PaymentQRViewProps) => {
  const [settings, setSettings] = useState<PaymentPageSettings>(defaultPaymentPageSettings);
  const [status, setStatus] = useState<PaymentStatus>(payment.status || "PENDING");
  const [scanned, setScanned] = useState(false);
  const [checking, setChecking] = useState(false);
  const settledRef = useRef(false);
  const qrWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getPaymentPageSettings().then(setSettings);
  }, []);

  const check = useCallback(async () => {
    if (settledRef.current) return;
    setChecking(true);
    const result = await getPaymentStatus(payment.order_id);
    setChecking(false);
    if (!result) return;

    setScanned(result.qr_scanned);
    setStatus(result.status);

    if (result.status === "SUCCESS") {
      settledRef.current = true;
      onPaid();
    } else if (result.status === "FAILED") {
      settledRef.current = true;
      onFailed?.();
    }
  }, [payment.order_id, onPaid, onFailed]);

  useEffect(() => {
    const interval = window.setInterval(check, 4000);
    check();
    return () => window.clearInterval(interval);
  }, [check]);

  const isImageQr = !!payment.qr_payload && /^(data:image|https?:\/\/.*\.(png|jpg|jpeg|svg))/i.test(payment.qr_payload);

  const handleDownload = () => {
    const canvas = qrWrapperRef.current?.querySelector("canvas");
    const href = isImageQr ? payment.qr_payload! : canvas?.toDataURL("image/png");
    if (!href) return;
    const link = document.createElement("a");
    link.href = href;
    link.download = `payment-${payment.order_id}.png`;
    link.click();
    toast.success("QR code saved");
  };

  const size = qrSizes[settings.qr_size] ?? 208;
  const copy =
    status === "SUCCESS"
      ? settings.success_message
      : status === "FAILED"
        ? settings.failed_message
        : scanned || status === "SCANNED"
          ? settings.scanned_message
          : settings.waiting_message;

  return (
    <div className="space-y-5">
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          {settings.header_text || settings.business_name}
        </p>
        <h3 className="text-lg font-semibold text-foreground">{copy.title}</h3>
        <p className="text-sm text-muted-foreground">{copy.description}</p>
      </div>

      {status === "SUCCESS" ? (
        <div className="flex flex-col items-center gap-3 py-6">
          <CheckCircle2 className="w-14 h-14 text-emerald-400 animate-in zoom-in duration-500" />
          {autoConfirming && (
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Completing your order...
            </p>
          )}
        </div>
      ) : status === "FAILED" ? (
        <div className="flex flex-col items-center gap-3 py-6">
          <XCircle className="w-14 h-14 text-destructive" />
        </div>
      ) : (
        <>
          <div
            ref={qrWrapperRef}
            className="mx-auto w-fit rounded-2xl bg-white p-4 border border-primary/20"
          >
            {payment.qr_payload && isImageQr ? (
              <img
                src={payment.qr_payload}
                alt="Payment QR code"
                width={size}
                height={size}
                style={{ width: size, height: size }}
              />
            ) : payment.qr_payload ? (
              <QRCodeCanvas
                value={embedRemarksInQrPayload(payment.qr_payload, payment.remarks || payment.order_id)}
                size={size}
                level="M"
                includeMargin={false}
              />
            ) : (
              <div
                className="flex items-center justify-center text-xs text-slate-500"
                style={{ width: size, height: size }}
              >
                QR unavailable — use the payment link below
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            {settings.show_qr_download && payment.qr_payload && (
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                {settings.qr_download_text}
              </Button>
            )}
            {payment.payment_url && (
              <Button variant="outline" size="sm" asChild>
                <a href={payment.payment_url} target="_blank" rel="noreferrer">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open payment app
                </a>
              </Button>
            )}
          </div>
        </>
      )}

      <div className="rounded-xl border border-primary/15 bg-background/60 divide-y divide-border/50">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-sm text-muted-foreground">{settings.amount_label}</span>
          <span className="text-lg font-bold text-primary">
            ₹{payment.amount.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-sm text-muted-foreground">{settings.order_label}</span>
          <span className="text-sm font-semibold text-foreground">{payment.order_id}</span>
        </div>
        {settings.show_remarks && payment.remarks && (
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-muted-foreground">Remarks</span>
            <span className="text-sm text-foreground">{payment.remarks}</span>
          </div>
        )}
      </div>

      {settings.instructions?.length > 0 && status !== "SUCCESS" && (
        <ul className="space-y-1.5 text-xs text-muted-foreground list-disc pl-5">
          {settings.instructions.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      )}

      {status !== "SUCCESS" && (
        <div className="flex gap-3">
          {onCancel && (
            <Button variant="outline" className="flex-1" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button className="flex-1 btn-cta" onClick={check} disabled={checking}>
            {checking ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Checking...
              </>
            ) : (
              paidButtonLabel || copy.button
            )}
          </Button>
        </div>
      )}
    </div>
  );
};
