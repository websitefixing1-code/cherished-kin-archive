import { createFileRoute } from "@tanstack/react-router";
import LoginRequired from "@/views/LoginRequired";

export const Route = createFileRoute("/login-required")({
  head: () => ({
    meta: [
      { title: "Login Required — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Login Required — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <LoginRequired />,
});
