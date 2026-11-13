import { createFileRoute } from "@tanstack/react-router";
import CapCutPro from "@/views/CapCutPro";

export const Route = createFileRoute("/product/capcut-pro")({
  head: () => ({
    meta: [
      { title: "Cap Cut Pro — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Cap Cut Pro — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <CapCutPro />,
});
