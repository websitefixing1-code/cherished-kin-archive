import { createFileRoute } from "@tanstack/react-router";
import Referrals from "@/views/Referrals";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export const Route = createFileRoute("/referrals")({
  head: () => ({
    meta: [
      { title: "Referrals — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Referrals — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ProtectedRoute><Referrals /></ProtectedRoute>,
});
