import { createFileRoute } from "@tanstack/react-router";
import ThumbnailDesign from "@/views/ThumbnailDesign";

export const Route = createFileRoute("/product/thumbnail-design")({
  head: () => ({
    meta: [
      { title: "Thumbnail Design — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Thumbnail Design — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ThumbnailDesign />,
});
