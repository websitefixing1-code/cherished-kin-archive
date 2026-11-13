import { createFileRoute } from "@tanstack/react-router";
import TikTokCoins from "@/views/TikTokCoins";

export const Route = createFileRoute("/product/tiktok-coins")({
  head: () => ({
    meta: [
      { title: "Tik Tok Coins — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Tik Tok Coins — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <TikTokCoins />,
});
