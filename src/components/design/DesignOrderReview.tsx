import { useState } from "react";
import type { DesignPackage } from "@/data/designPackages";
import { CouponInput } from "@/components/checkout/CouponInput";
import { PaymentChoiceActions } from "@/components/checkout/PaymentChoiceActions";
import { OrderReviewLayout } from "@/components/checkout/OrderReviewLayout";
import type { CouponValidation } from "@/lib/couponApi";
import type { OrderInput } from "@/lib/orderApi";
import productImage from "@/assets/baba-gaming-logo.jpg";
interface DesignOrderReviewProps { isOpen: boolean; onClose: () => void; onConfirm: (couponCode?: string, finalPrice?: number) => void; pendingOrder?: OrderInput; orderData: { orderId: string; package: DesignPackage; email: string; whatsapp: string; userEmail: string; currentBalance: number; }; isSubmitting: boolean; }
export const DesignOrderReview = ({ isOpen, onClose, onConfirm, pendingOrder, orderData, isSubmitting }: DesignOrderReviewProps) => {
  const { orderId, package: pkg, email, whatsapp, userEmail, currentBalance } = orderData;
  const [appliedCoupon, setAppliedCoupon] = useState<(CouponValidation & { code: string }) | null>(null);
  const finalPrice = appliedCoupon?.final_price ?? pkg.price;
  const details = [{ label: "Contact Email", value: email, copyValue: email }, { label: "WhatsApp", value: whatsapp }, { label: "Account Email", value: userEmail }, { label: "Delivery", value: pkg.deliveryTime }, { label: "Description", value: pkg.description }];
  return <OrderReviewLayout open={isOpen} onClose={onClose} orderId={orderId} productName="Design Service" packageName={pkg.name} productImage={productImage} amount={finalPrice} details={details} coupon={<CouponInput orderAmount={pkg.price} productCategory="other" onCouponApplied={setAppliedCoupon} onCouponRemoved={() => setAppliedCoupon(null)} appliedCoupon={appliedCoupon} />} discount={appliedCoupon?.discount_amount ?? 0} balance={currentBalance} busy={isSubmitting}>
    <PaymentChoiceActions pendingOrder={pendingOrder ? { ...pendingOrder, coupon_code: appliedCoupon?.code } : undefined} amount={finalPrice} balance={currentBalance} productName={pkg.name} onUseCredits={() => onConfirm(appliedCoupon?.code, finalPrice)} busy={isSubmitting} />
  </OrderReviewLayout>;
};
