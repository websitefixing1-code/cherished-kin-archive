import { createFileRoute } from "@tanstack/react-router";
import FreefireDiamond from "@/views/FreefireDiamond";

export const Route = createFileRoute("/product/freefire-diamond")({
  head: () => ({
    meta: [
      { title: "Freefire Diamond — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Freefire Diamond — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <FreefireDiamond />,
});
