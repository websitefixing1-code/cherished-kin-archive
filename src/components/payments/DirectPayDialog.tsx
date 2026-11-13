import { useEffect, useState, useRef } from "react";
import { createPayment, type CreatedPayment } from "@/lib/paymentApi";
import { PaymentQRModal } from "./PaymentQRModal";
import { generateUniqueOrderId, registerOrderMapping } from "@/lib/orderIdService";
import { toast } from "sonner";

interface DirectPayDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  amount: number;
  productName: string;
  packageName?: string;
  quantity?: number;
  productId?: string;
  /** Called once the payment is confirmed and the credits have landed in the wallet. */
  onPaid: () => void;
  completing?: boolean;
}

/**
 * Pay for a single product directly using the unified Baba Gaming Store QR Payment modal.
 */
export const DirectPayDialog = ({
  open,
  onOpenChange,
  amount,
  productName,
  packageName,
  quantity = 1,
  productId,
  onPaid,
}: DirectPayDialogProps) => {
  const [payment, setPayment] = useState<CreatedPayment | null>(null);
  const [universalOrderId, setUniversalOrderId] = useState<string>("");
  const startingRef = useRef(false);

  useEffect(() => {
    if (!open) {
      setPayment(null);
      setUniversalOrderId("");
      startingRef.current = false;
      return;
    }
    if (startingRef.current) return;
    startingRef.current = true;

    let cancelled = false;
    const start = async () => {
      try {
        const uniqueId = await generateUniqueOrderId();
        if (cancelled) return;
        setUniversalOrderId(uniqueId);

        const result = await createPayment({
          amount,
          purpose: "product",
          productName,
          productId,
          mode: "seamless",
          orderId: uniqueId,
          remarks: uniqueId,
        });

        if (cancelled) return;
        if (result.success && result.payment) {
          await registerOrderMapping(result.payment.order_id, uniqueId);
          setPayment(result.payment);
        } else {
          toast.error(result.error || "Could not start the payment");
          onOpenChange(false);
        }
      } catch (err: any) {
        toast.error(err.message || "Payment initialization failed");
        onOpenChange(false);
      } finally {
        startingRef.current = false;
      }
    };
    start();
    return () => {
      cancelled = true;
    };
  }, [open, amount, productName, productId, onOpenChange]);

  const handleRegenerate = async () => {
    const result = await createPayment({
      amount,
      purpose: "product",
      productName,
      productId,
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

  if (!payment) return null;

  return (
    <PaymentQRModal
      open={open}
      onOpenChange={onOpenChange}
      orderId={universalOrderId}
      paymentOrderId={payment.order_id}
      amount={amount}
      qrPayload={payment.qr_payload}
      remarks={universalOrderId}
      itemTitle={productName}
      packageTitle={packageName}
      quantity={quantity}
      isWalletTopup={false}
      onPaid={onPaid}
      onRegenerateQR={handleRegenerate}
    />
  );
};
