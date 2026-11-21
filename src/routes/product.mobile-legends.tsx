import { createFileRoute } from "@tanstack/react-router";
import MobileLegends from "@/views/MobileLegends";

export const Route = createFileRoute("/product/mobile-legends")({
  head: () => ({
    meta: [
      { title: "Mobile Legends — Baba Gaming" },
      { name: "description", content: "Buy Mobile Legends diamonds and passes at Baba Gaming with Wallet Pay or Direct Pay." },
      { property: "og:title", content: "Mobile Legends — Baba Gaming" },
      { property: "og:description", content: "Buy Mobile Legends diamonds and passes at Baba Gaming with Wallet Pay or Direct Pay." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <MobileLegends />,
});
