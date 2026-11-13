import { createFileRoute } from "@tanstack/react-router";
import BannerDesign from "@/views/BannerDesign";

export const Route = createFileRoute("/product/banner-design")({
  head: () => ({
    meta: [
      { title: "Banner Design — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Banner Design — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <BannerDesign />,
});
