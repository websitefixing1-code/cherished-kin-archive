import { useState } from "react";
import type { RobloxPackage } from "@/data/robloxPackages";
import { CouponInput } from "@/components/checkout/CouponInput";
import { PaymentChoiceActions } from "@/components/checkout/PaymentChoiceActions";
import { OrderReviewLayout } from "@/components/checkout/OrderReviewLayout";
import type { CouponValidation } from "@/lib/couponApi";
import type { OrderInput } from "@/lib/orderApi";
import productImage from "@/assets/roblox-new.jpg";
interface RobloxOrderReviewProps { isOpen: boolean; onClose: () => void; onConfirm: (couponCode?: string, finalPrice?: number) => void; pendingOrder?: OrderInput; orderData: { orderId: string; package: RobloxPackage; username: string; password: string; whatsapp?: string; email: string; currentBalance: number; }; isSubmitting: boolean; purchaseQuantity?: number; totalPrice?: number; totalItems?: number; }
export const RobloxOrderReview = ({ isOpen, onClose, onConfirm, pendingOrder, orderData, isSubmitting, purchaseQuantity = 1, totalPrice: propTotalPrice, totalItems: propTotalItems }: RobloxOrderReviewProps) => {
  const { orderId, package: pkg, username, whatsapp, email, currentBalance } = orderData;
  const totalPrice = propTotalPrice ?? pkg.price * purchaseQuantity;
  const totalItems = propTotalItems ?? pkg.quantity * purchaseQuantity;
  const [appliedCoupon, setAppliedCoupon] = useState<(CouponValidation & { code: string }) | null>(null);
  const finalPrice = appliedCoupon?.final_price ?? totalPrice;
  const details = [{ label: "Username", value: username, copyValue: username }, { label: "Password", value: "••••••••" }, ...(whatsapp ? [{ label: "WhatsApp", value: whatsapp }] : []), { label: "Email", value: email }, { label: "Total Robux", value: totalItems.toLocaleString() }];
  return <OrderReviewLayout open={isOpen} onClose={onClose} orderId={orderId} productName="ROBLOX" packageName={`${pkg.name}${purchaseQuantity > 1 ? ` × ${purchaseQuantity}` : ""}`} productImage={productImage} amount={finalPrice} details={details} quantityDetails={purchaseQuantity > 1 ? <>Unit price: ₹{pkg.price.toLocaleString()} each</> : undefined} coupon={<CouponInput orderAmount={totalPrice} productCategory="roblox" onCouponApplied={setAppliedCoupon} onCouponRemoved={() => setAppliedCoupon(null)} appliedCoupon={appliedCoupon} />} discount={appliedCoupon?.discount_amount ?? 0} balance={currentBalance} busy={isSubmitting}>
    <PaymentChoiceActions pendingOrder={pendingOrder ? { ...pendingOrder, coupon_code: appliedCoupon?.code } : undefined} amount={finalPrice} balance={currentBalance} productName={pkg.name} productId="roblox" onUseCredits={() => onConfirm(appliedCoupon?.code, finalPrice)} busy={isSubmitting} />
  </OrderReviewLayout>;
};
