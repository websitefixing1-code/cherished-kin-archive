import { createFileRoute } from "@tanstack/react-router";
import Login from "@/views/Login";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Login — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <Login />,
});
