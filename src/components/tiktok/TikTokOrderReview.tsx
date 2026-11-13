import { useEffect, useState } from "react";
import type { TikTokPackage } from "@/data/tiktokPackages";
import type { TikTokFormData } from "./TikTokUserInputForm";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveBalance } from "@/hooks/useLiveBalance";
import { CouponInput } from "@/components/checkout/CouponInput";
import { PaymentChoiceActions } from "@/components/checkout/PaymentChoiceActions";
import { OrderReviewLayout } from "@/components/checkout/OrderReviewLayout";
import type { CouponValidation } from "@/lib/couponApi";
import type { OrderInput } from "@/lib/orderApi";
import productImage from "@/assets/product-tiktok.jpg";

interface TikTokOrderReviewProps {
  isOpen: boolean; onClose: () => void; onConfirm: (couponCode?: string, finalPrice?: number) => void; pendingOrder?: OrderInput; selectedPackage: TikTokPackage | null; formData: TikTokFormData | null; orderId: string; purchaseQuantity: number; totalPrice: number; totalItems: number;
}

export const TikTokOrderReview = ({ isOpen, onClose, onConfirm, pendingOrder, selectedPackage, formData, orderId, purchaseQuantity, totalPrice, totalItems }: TikTokOrderReviewProps) => {
  const { user } = useAuth();
  const { balance, fetchNow } = useLiveBalance();
  const [appliedCoupon, setAppliedCoupon] = useState<(CouponValidation & { code: string }) | null>(null);
  
  useEffect(() => { if (isOpen) { void fetchNow(); setAppliedCoupon(null); } }, [isOpen]);
  if (!selectedPackage || !formData) return null;
  const finalPrice = appliedCoupon?.final_price ?? totalPrice;
  const discount = appliedCoupon?.discount_amount ?? 0;
  const details = [
      { label: "TikTok Username", value: formData.username, copyValue: formData.username },
      { label: "TikTok Password", value: "••••••••" },
      ...(formData.whatsapp ? [{ label: "WhatsApp", value: formData.whatsapp }] : []),
      ...(user?.email ? [{ label: "Email", value: user.email }] : []),
      { label: "Total Coins", value: totalItems.toLocaleString() },
    ];

  return <OrderReviewLayout open={isOpen} onClose={onClose} orderId={orderId} productName="TikTok Coins" packageName={`${selectedPackage.name}${purchaseQuantity > 1 ? ` × ${purchaseQuantity}` : ""}`} productImage={productImage} amount={finalPrice} details={details} quantityDetails={purchaseQuantity > 1 ? <>Unit price: ₹{selectedPackage.price.toLocaleString()} each</> : undefined} coupon={<CouponInput orderAmount={totalPrice} productCategory="tiktok" onCouponApplied={setAppliedCoupon} onCouponRemoved={() => setAppliedCoupon(null)} appliedCoupon={appliedCoupon} />} discount={discount} balance={balance} busy={false}>
    <PaymentChoiceActions pendingOrder={pendingOrder ? { ...pendingOrder, coupon_code: appliedCoupon?.code } : undefined} amount={finalPrice} balance={balance} productName={selectedPackage.name} productId="tiktok" onUseCredits={() => onConfirm(appliedCoupon?.code, finalPrice)} busy={false} />
  </OrderReviewLayout>;
};
