import { createFileRoute } from "@tanstack/react-router";
import AdminPanel from "@/views/AdminPanel";
import { AdminRoute } from "@/components/AdminRoute";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Panel — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Admin Panel — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <AdminRoute><AdminPanel /></AdminRoute>,
});
