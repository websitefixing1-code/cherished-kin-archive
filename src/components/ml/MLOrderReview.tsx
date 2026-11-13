import { useEffect, useState } from "react";
import type { MLPackage } from "./MLPackageSelector";
import { useLiveBalance } from "@/hooks/useLiveBalance";
import { CouponInput } from "@/components/checkout/CouponInput";
import { PaymentChoiceActions } from "@/components/checkout/PaymentChoiceActions";
import { OrderReviewLayout } from "@/components/checkout/OrderReviewLayout";
import type { CouponValidation } from "@/lib/couponApi";
import type { OrderInput } from "@/lib/orderApi";
import productImage from "@/assets/game-ml.jpg";

interface MLOrderReviewProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (couponCode?: string, finalPrice?: number) => void;
  pendingOrder?: OrderInput;
  orderData: {
    orderId: string;
    package: MLPackage;
    userId: string;
    zoneId: string;
    playerName?: string;
    whatsapp?: string;
    email: string;
  };
  isPlacingOrder?: boolean;
  totalPrice?: number;
  totalItems?: number;
}

export const MLOrderReview = ({
  isOpen,
  onClose,
  onConfirm,
  pendingOrder,
  orderData,
  isPlacingOrder = false,
  totalPrice: propTotalPrice,
  totalItems: propTotalItems,
}: MLOrderReviewProps) => {
  const { balance, fetchNow } = useLiveBalance();
  const [appliedCoupon, setAppliedCoupon] = useState<(CouponValidation & { code: string }) | null>(null);
  const { orderId, package: pkg, userId, zoneId, playerName, whatsapp, email } = orderData;

  useEffect(() => {
    if (isOpen) {
      void fetchNow();
      setAppliedCoupon(null);
    }
  }, [isOpen]);

  const totalPrice = propTotalPrice ?? pkg.price;
  const totalItems = propTotalItems ?? pkg.quantity;
  const finalPrice = appliedCoupon?.final_price ?? totalPrice;

  const details = [
    { label: "User ID", value: userId, copyValue: userId },
    { label: "Zone ID", value: zoneId, copyValue: zoneId },
    ...(playerName ? [{ label: "Player Name", value: playerName }] : []),
    ...(whatsapp ? [{ label: "WhatsApp", value: whatsapp }] : []),
    { label: "Email", value: email },
    { label: "Total Diamonds", value: totalItems.toLocaleString() },
  ];

  return (
    <OrderReviewLayout
      open={isOpen}
      onClose={onClose}
      orderId={orderId}
      productName="MOBILE LEGENDS"
      packageName={pkg.name}
      productImage={productImage}
      amount={finalPrice}
      details={details}
      coupon={
        <CouponInput
          orderAmount={totalPrice}
          productCategory="mobile_legends"
          onCouponApplied={setAppliedCoupon}
          onCouponRemoved={() => setAppliedCoupon(null)}
          appliedCoupon={appliedCoupon}
        />
      }
      discount={appliedCoupon?.discount_amount ?? 0}
      balance={balance}
      busy={isPlacingOrder}
    >
      <PaymentChoiceActions
        pendingOrder={pendingOrder ? { ...pendingOrder, coupon_code: appliedCoupon?.code } : undefined}
        amount={finalPrice}
        balance={balance}
        productName={pkg.name}
        productId="mobile_legends"
        onUseCredits={() => onConfirm(appliedCoupon?.code, finalPrice)}
        busy={isPlacingOrder}
      />
    </OrderReviewLayout>
  );
};
