import { createFileRoute } from "@tanstack/react-router";
import YouTube from "@/views/YouTube";

export const Route = createFileRoute("/product/youtube-premium")({
  head: () => ({
    meta: [
      { title: "You Tube — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "You Tube — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <YouTube />,
});
