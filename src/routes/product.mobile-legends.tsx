import { createFileRoute } from "@tanstack/react-router";
import MobileLegends from "@/views/MobileLegends";

export const Route = createFileRoute("/product/mobile-legends")({
  head: () => ({
    meta: [
      { title: "Mobile Legends — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Mobile Legends — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <MobileLegends />,
});
