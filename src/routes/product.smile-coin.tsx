import { createFileRoute } from "@tanstack/react-router";
import SmileCoin from "@/views/SmileCoin";

export const Route = createFileRoute("/product/smile-coin")({
  head: () => ({
    meta: [
      { title: "Smile Coin — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Smile Coin — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <SmileCoin />,
});
