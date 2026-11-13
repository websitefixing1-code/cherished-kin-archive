import { createFileRoute } from "@tanstack/react-router";
import Signup from "@/views/Signup";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Signup — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Signup — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <Signup />,
});
