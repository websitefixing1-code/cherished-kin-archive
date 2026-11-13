import { createFileRoute } from "@tanstack/react-router";
import Wishlist from "@/views/Wishlist";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Wishlist — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ProtectedRoute><Wishlist /></ProtectedRoute>,
});
