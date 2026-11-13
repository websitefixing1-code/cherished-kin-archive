import { createFileRoute } from "@tanstack/react-router";
import ClashOfClans from "@/views/ClashOfClans";

export const Route = createFileRoute("/product/clash-of-clans")({
  head: () => ({
    meta: [
      { title: "Clash Of Clans — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Clash Of Clans — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ClashOfClans />,
});
