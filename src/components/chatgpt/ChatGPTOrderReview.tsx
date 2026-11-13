import { useEffect, useState } from "react";
import type { ChatGPTPackage } from "@/data/chatgptPackages";
import type { ChatGPTFormData } from "./ChatGPTUserInputForm";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveBalance } from "@/hooks/useLiveBalance";
import { CouponInput } from "@/components/checkout/CouponInput";
import { PaymentChoiceActions } from "@/components/checkout/PaymentChoiceActions";
import { OrderReviewLayout } from "@/components/checkout/OrderReviewLayout";
import type { CouponValidation } from "@/lib/couponApi";
import type { OrderInput } from "@/lib/orderApi";
import productImage from "@/assets/product-chatgpt.jpg";

interface ChatGPTOrderReviewProps {
  isOpen: boolean; onClose: () => void; onConfirm: (couponCode?: string, finalPrice?: number) => void; pendingOrder?: OrderInput; selectedPackage: ChatGPTPackage | null; formData: ChatGPTFormData | null; orderId: string; purchaseQuantity: number; totalPrice: number;
}

export const ChatGPTOrderReview = ({ isOpen, onClose, onConfirm, pendingOrder, selectedPackage, formData, orderId, purchaseQuantity, totalPrice }: ChatGPTOrderReviewProps) => {
  const { user } = useAuth();
  const { balance, fetchNow } = useLiveBalance();
  const [appliedCoupon, setAppliedCoupon] = useState<(CouponValidation & { code: string }) | null>(null);
  
  useEffect(() => { if (isOpen) { void fetchNow(); setAppliedCoupon(null); } }, [isOpen]);
  if (!selectedPackage || !formData) return null;
  const finalPrice = appliedCoupon?.final_price ?? totalPrice;
  const discount = appliedCoupon?.discount_amount ?? 0;
  const details = [
      { label: "Email Address", value: formData.email, copyValue: formData.email },
      { label: "Email Password", value: "••••••••" },
      ...(user?.email ? [{ label: "Your Account", value: user.email }] : []),
      { label: "Duration", value: selectedPackage.duration },
    ];

  return <OrderReviewLayout open={isOpen} onClose={onClose} orderId={orderId} productName="ChatGPT Plus" packageName={`${selectedPackage.name}${purchaseQuantity > 1 ? ` × ${purchaseQuantity}` : ""}`} productImage={productImage} amount={finalPrice} details={details} quantityDetails={purchaseQuantity > 1 ? <>Unit price: ₹{selectedPackage.price.toLocaleString()} each</> : undefined} coupon={<CouponInput orderAmount={totalPrice} productCategory="chatgpt" onCouponApplied={setAppliedCoupon} onCouponRemoved={() => setAppliedCoupon(null)} appliedCoupon={appliedCoupon} />} discount={discount} balance={balance} busy={false}>
    <PaymentChoiceActions
      pendingOrder={pendingOrder ? { ...pendingOrder, coupon_code: appliedCoupon?.code } : undefined}
      amount={finalPrice}
      balance={balance}
      productName={selectedPackage.name}
      productId="chatgpt"
      onUseCredits={() => onConfirm(appliedCoupon?.code, finalPrice)}
      busy={false}
    />
  </OrderReviewLayout>;
};
