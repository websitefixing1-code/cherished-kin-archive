import { useEffect, useState } from "react";
import type { PubgPackage } from "@/data/pubgPackages";
import type { PubgFormData } from "./PubgUserInputForm";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveBalance } from "@/hooks/useLiveBalance";
import { CouponInput } from "@/components/checkout/CouponInput";
import { PaymentChoiceActions } from "@/components/checkout/PaymentChoiceActions";
import { OrderReviewLayout } from "@/components/checkout/OrderReviewLayout";
import type { CouponValidation } from "@/lib/couponApi";
import type { OrderInput } from "@/lib/orderApi";
import productImage from "@/assets/game-pubg.jpg";

interface PubgOrderReviewProps {
  isOpen: boolean; onClose: () => void; onConfirm: (couponCode?: string, finalPrice?: number) => void; pendingOrder?: OrderInput; selectedPackage: PubgPackage | null; formData: PubgFormData | null; orderId: string; isPlacingOrder?: boolean; purchaseQuantity?: number; totalPrice?: number; totalItems?: number;
}

export const PubgOrderReview = ({ isOpen, onClose, onConfirm, pendingOrder, selectedPackage, formData, orderId, isPlacingOrder = false, purchaseQuantity = 1, totalPrice: propTotalPrice, totalItems: propTotalItems }: PubgOrderReviewProps) => {
  const { user } = useAuth();
  const { balance, fetchNow } = useLiveBalance();
  const [appliedCoupon, setAppliedCoupon] = useState<(CouponValidation & { code: string }) | null>(null);
  const totalPrice = propTotalPrice ?? (selectedPackage?.price ?? 0) * purchaseQuantity;
  const totalItems = propTotalItems ?? (selectedPackage?.quantity ?? 0) * purchaseQuantity;
  useEffect(() => { if (isOpen) { void fetchNow(); setAppliedCoupon(null); } }, [isOpen]);
  if (!selectedPackage || !formData) return null;
  const finalPrice = appliedCoupon?.final_price ?? totalPrice;
  const discount = appliedCoupon?.discount_amount ?? 0;
  const details = [
      { label: "PUBG ID", value: formData.pubgId, copyValue: formData.pubgId },
      { label: "Username", value: formData.username },
      ...(formData.whatsapp ? [{ label: "WhatsApp", value: formData.whatsapp }] : []),
      { label: "Total UC", value: totalItems.toLocaleString() },
    ];

  return <OrderReviewLayout open={isOpen} onClose={onClose} orderId={orderId} productName="PUBG Mobile UC" packageName={`${selectedPackage.name}${purchaseQuantity > 1 ? ` × ${purchaseQuantity}` : ""}`} productImage={productImage} amount={finalPrice} details={details} quantityDetails={purchaseQuantity > 1 ? <>Unit price: ₹{selectedPackage.price.toLocaleString()} each</> : undefined} coupon={<CouponInput orderAmount={totalPrice} productCategory="pubg" onCouponApplied={setAppliedCoupon} onCouponRemoved={() => setAppliedCoupon(null)} appliedCoupon={appliedCoupon} />} discount={discount} balance={balance} busy={isPlacingOrder}>
    <PaymentChoiceActions pendingOrder={pendingOrder ? { ...pendingOrder, coupon_code: appliedCoupon?.code } : undefined} amount={finalPrice} balance={balance} productName={selectedPackage.name} productId="pubg" onUseCredits={() => onConfirm(appliedCoupon?.code, finalPrice)} busy={isPlacingOrder} />
  </OrderReviewLayout>;
};
