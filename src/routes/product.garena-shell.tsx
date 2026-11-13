import { createFileRoute } from "@tanstack/react-router";
import GarenaShell from "@/views/GarenaShell";

export const Route = createFileRoute("/product/garena-shell")({
  head: () => ({
    meta: [
      { title: "Garena Shell — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Garena Shell — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <GarenaShell />,
});
