import { createFileRoute } from "@tanstack/react-router";
import UnipinUC from "@/views/UnipinUC";

export const Route = createFileRoute("/product/unipin-uc")({
  head: () => ({
    meta: [
      { title: "Unipin U C — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Unipin U C — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <UnipinUC />,
});
