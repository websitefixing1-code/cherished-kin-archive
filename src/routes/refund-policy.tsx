import { createFileRoute } from "@tanstack/react-router";
import RefundPolicy from "@/views/RefundPolicy";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — Baba Gaming" },
      { name: "description", content: "Official Terms and Conditions, Payment Verification, and Store Policies at Baba Gaming." },
      { property: "og:title", content: "Terms & Conditions — Baba Gaming" },
      { property: "og:description", content: "Official Terms and Conditions, Payment Verification, and Store Policies at Baba Gaming." },
    ],
  }),
  component: () => <RefundPolicy />,
});
