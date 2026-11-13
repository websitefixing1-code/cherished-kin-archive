import { createFileRoute } from "@tanstack/react-router";
import ReferAndEarn from "@/views/ReferAndEarn";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export const Route = createFileRoute("/refer-earn")({
  head: () => ({
    meta: [
      { title: "Refer And Earn — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Refer And Earn — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ProtectedRoute><ReferAndEarn /></ProtectedRoute>,
});
