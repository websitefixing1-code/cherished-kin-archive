import { createFileRoute } from "@tanstack/react-router";
import Rewards from "@/views/Rewards";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export const Route = createFileRoute("/rewards")({
  head: () => ({
    meta: [
      { title: "Rewards — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Rewards — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ProtectedRoute><Rewards /></ProtectedRoute>,
});
