import { createFileRoute } from "@tanstack/react-router";
import PubgMobile from "@/views/PubgMobile";

export const Route = createFileRoute("/product/pubg-mobile")({
  head: () => ({
    meta: [
      { title: "Pubg Mobile — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Pubg Mobile — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <PubgMobile />,
});
