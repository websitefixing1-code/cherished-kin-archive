import { createFileRoute } from "@tanstack/react-router";
import CouponPolicy from "@/views/CouponPolicy";

export const Route = createFileRoute("/coupon-policy")({
  head: () => ({
    meta: [
      { title: "Coupon Policy — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Coupon Policy — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <CouponPolicy />,
});
