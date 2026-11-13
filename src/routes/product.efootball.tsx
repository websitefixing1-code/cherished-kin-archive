import { createFileRoute } from "@tanstack/react-router";
import EFootball from "@/views/EFootball";

export const Route = createFileRoute("/product/efootball")({
  head: () => ({
    meta: [
      { title: "E Football — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "E Football — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <EFootball />,
});
