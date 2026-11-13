import { createFileRoute } from "@tanstack/react-router";
import UserNotifications from "@/views/UserNotifications";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "User Notifications — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "User Notifications — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ProtectedRoute><UserNotifications /></ProtectedRoute>,
});
