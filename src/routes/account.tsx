import { createFileRoute } from "@tanstack/react-router";
import Account from "@/views/Account";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Account — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Account — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ProtectedRoute><Account /></ProtectedRoute>,
});
