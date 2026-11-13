import { useEffect, useState } from "react";
import type { Package } from "@/data/freefirePackages";
import type { UserFormData } from "./UserInputForm";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveBalance } from "@/hooks/useLiveBalance";
import { CouponInput } from "@/components/checkout/CouponInput";
import { PaymentChoiceActions } from "@/components/checkout/PaymentChoiceActions";
import { OrderReviewLayout } from "@/components/checkout/OrderReviewLayout";
import type { CouponValidation } from "@/lib/couponApi";
import type { OrderInput } from "@/lib/orderApi";
import productImage from "@/assets/ff-icon.png";

interface OrderReviewProps { isOpen: boolean; onClose: () => void; onConfirm: (couponCode?: string, finalPrice?: number) => void; pendingOrder?: OrderInput; selectedPackage: Package | null; formData: UserFormData | null; orderId: string; isPlacingOrder?: boolean; purchaseQuantity?: number; totalPrice?: number; totalItems?: number; }

export const OrderReview = ({ isOpen, onClose, onConfirm, pendingOrder, selectedPackage, formData, orderId, isPlacingOrder = false, purchaseQuantity = 1, totalPrice: propTotalPrice, totalItems: propTotalItems }: OrderReviewProps) => {
  const { user } = useAuth();
  const { balance, fetchNow } = useLiveBalance();
  const [appliedCoupon, setAppliedCoupon] = useState<(CouponValidation & { code: string }) | null>(null);
  useEffect(() => { if (isOpen) { void fetchNow(); setAppliedCoupon(null); } }, [isOpen]);
  if (!selectedPackage || !formData) return null;
  const totalPrice = propTotalPrice ?? selectedPackage.price * purchaseQuantity;
  const totalItems = propTotalItems ?? selectedPackage.quantity * purchaseQuantity;
  const finalPrice = appliedCoupon?.final_price ?? totalPrice;
  const discount = appliedCoupon?.discount_amount ?? 0;
  const details = [
    { label: "Player ID", value: formData.uid, copyValue: formData.uid },
    ...(formData.username ? [{ label: "Player Name", value: formData.username }] : []),
    ...(formData.whatsapp ? [{ label: "WhatsApp", value: formData.whatsapp }] : []),
    ...(user?.email ? [{ label: "Email", value: user.email }] : []),
    { label: "Estimated Delivery", value: "2–5 min" },
  ];
  return <OrderReviewLayout open={isOpen} onClose={onClose} orderId={orderId} productName="FREE FIRE" packageName={`${selectedPackage.name}${purchaseQuantity > 1 ? ` × ${purchaseQuantity}` : ""}`} productImage={productImage} amount={finalPrice} details={details} quantityDetails={purchaseQuantity > 1 ? <div className="flex justify-between"><span>{purchaseQuantity} × {selectedPackage.quantity.toLocaleString()} Diamonds</span><strong className="text-primary">{totalItems.toLocaleString()} total</strong></div> : undefined} coupon={<CouponInput orderAmount={totalPrice} productCategory="freefire" onCouponApplied={setAppliedCoupon} onCouponRemoved={() => setAppliedCoupon(null)} appliedCoupon={appliedCoupon} />} discount={discount} balance={balance} busy={isPlacingOrder}>
    <PaymentChoiceActions pendingOrder={pendingOrder ? { ...pendingOrder, coupon_code: appliedCoupon?.code } : undefined} amount={finalPrice} balance={balance} productName={selectedPackage.name} productId="freefire" onUseCredits={() => onConfirm(appliedCoupon?.code, finalPrice)} busy={isPlacingOrder} />
  </OrderReviewLayout>;
};
