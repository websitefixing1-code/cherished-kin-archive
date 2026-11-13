import { createFileRoute } from "@tanstack/react-router";
import DeveloperPanel from "@/views/DeveloperPanel";
import { DeveloperRoute } from "@/components/DeveloperRoute";

export const Route = createFileRoute("/developer")({
  head: () => ({
    meta: [
      { title: "Developer Panel — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Developer Panel — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <DeveloperRoute><DeveloperPanel /></DeveloperRoute>,
});
