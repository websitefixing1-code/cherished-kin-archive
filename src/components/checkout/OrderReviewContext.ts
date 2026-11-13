import { createContext, useContext } from "react";

export type PaymentMethodType = "direct" | "wallet";

export interface OrderReviewContextValue {
  method: PaymentMethodType;
  setMethod: (m: PaymentMethodType) => void;
}

export const OrderReviewContext = createContext<OrderReviewContextValue | null>(null);

export const useOrderReview = () => useContext(OrderReviewContext);
