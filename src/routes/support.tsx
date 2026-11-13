import { createFileRoute } from "@tanstack/react-router";
import SupportTickets from "@/views/SupportTickets";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support Tickets — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Support Tickets — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ProtectedRoute><SupportTickets /></ProtectedRoute>,
});
