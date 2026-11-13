import { createFileRoute } from "@tanstack/react-router";
import RobloxTopUp from "@/views/RobloxTopUp";

export const Route = createFileRoute("/product/roblox-topup")({
  head: () => ({
    meta: [
      { title: "Roblox Top Up — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Roblox Top Up — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <RobloxTopUp />,
});
