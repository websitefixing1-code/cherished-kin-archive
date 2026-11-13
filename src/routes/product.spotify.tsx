import { createFileRoute } from "@tanstack/react-router";
import Spotify from "@/views/Spotify";

export const Route = createFileRoute("/product/spotify")({
  head: () => ({
    meta: [
      { title: "Spotify — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Spotify — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <Spotify />,
});
