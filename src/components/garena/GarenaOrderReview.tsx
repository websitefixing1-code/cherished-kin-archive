import { useEffect, useState } from "react";
import type { GarenaPackage } from "@/data/garenaPackages";
import type { GarenaFormData } from "./GarenaUserInputForm";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveBalance } from "@/hooks/useLiveBalance";
import { CouponInput } from "@/components/checkout/CouponInput";
import { PaymentChoiceActions } from "@/components/checkout/PaymentChoiceActions";
import { OrderReviewLayout } from "@/components/checkout/OrderReviewLayout";
import type { CouponValidation } from "@/lib/couponApi";
import type { OrderInput } from "@/lib/orderApi";
import productImage from "@/assets/product-garena.jpg";

interface GarenaOrderReviewProps {
  isOpen: boolean; onClose: () => void; onConfirm: (couponCode?: string, finalPrice?: number) => void; pendingOrder?: OrderInput; selectedPackage: GarenaPackage | null; formData: GarenaFormData | null; orderId: string; purchaseQuantity: number; totalPrice: number; totalItems: number;
}

export const GarenaOrderReview = ({ isOpen, onClose, onConfirm, pendingOrder, selectedPackage, formData, orderId, purchaseQuantity, totalPrice, totalItems }: GarenaOrderReviewProps) => {
  const { user } = useAuth();
  const { balance, fetchNow } = useLiveBalance();
  const [appliedCoupon, setAppliedCoupon] = useState<(CouponValidation & { code: string }) | null>(null);
  
  useEffect(() => { if (isOpen) { void fetchNow(); setAppliedCoupon(null); } }, [isOpen]);
  if (!selectedPackage || !formData) return null;
  const finalPrice = appliedCoupon?.final_price ?? totalPrice;
  const discount = appliedCoupon?.discount_amount ?? 0;
  const details = [
      { label: "Email Address", value: formData.email, copyValue: formData.email },
      ...(formData.whatsapp ? [{ label: "WhatsApp", value: formData.whatsapp }] : []),
      ...(user?.email ? [{ label: "Account Email", value: user.email }] : []),
      { label: "Total Shells", value: totalItems.toLocaleString() },
    ];

  return <OrderReviewLayout open={isOpen} onClose={onClose} orderId={orderId} productName="Garena Shells" packageName={`${selectedPackage.name}${purchaseQuantity > 1 ? ` × ${purchaseQuantity}` : ""}`} productImage={productImage} amount={finalPrice} details={details} quantityDetails={purchaseQuantity > 1 ? <>Unit price: ₹{selectedPackage.price.toLocaleString()} each</> : undefined} coupon={<CouponInput orderAmount={totalPrice} productCategory="garena" onCouponApplied={setAppliedCoupon} onCouponRemoved={() => setAppliedCoupon(null)} appliedCoupon={appliedCoupon} />} discount={discount} balance={balance} busy={false}>
    <PaymentChoiceActions pendingOrder={pendingOrder ? { ...pendingOrder, coupon_code: appliedCoupon?.code } : undefined} amount={finalPrice} balance={balance} productName={selectedPackage.name} onUseCredits={() => onConfirm(appliedCoupon?.code, finalPrice)} busy={false} />
  </OrderReviewLayout>;
};
