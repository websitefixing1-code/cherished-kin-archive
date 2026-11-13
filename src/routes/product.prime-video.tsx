import { createFileRoute } from "@tanstack/react-router";
import PrimeVideo from "@/views/PrimeVideo";

export const Route = createFileRoute("/product/prime-video")({
  head: () => ({
    meta: [
      { title: "Prime Video — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Prime Video — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <PrimeVideo />,
});
