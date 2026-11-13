import { createFileRoute } from "@tanstack/react-router";
import Subscriptions from "@/views/Subscriptions";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export const Route = createFileRoute("/subscriptions")({
  head: () => ({
    meta: [
      { title: "Subscriptions — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Subscriptions — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ProtectedRoute><Subscriptions /></ProtectedRoute>,
});
