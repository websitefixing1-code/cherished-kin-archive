import { createFileRoute } from "@tanstack/react-router";
import Netflix from "@/views/Netflix";

export const Route = createFileRoute("/product/netflix")({
  head: () => ({
    meta: [
      { title: "Netflix — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Netflix — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <Netflix />,
});
