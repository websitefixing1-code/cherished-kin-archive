import { createFileRoute } from "@tanstack/react-router";
import LogoDesign from "@/views/LogoDesign";

export const Route = createFileRoute("/product/logo-design")({
  head: () => ({
    meta: [
      { title: "Logo Design — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Logo Design — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <LogoDesign />,
});
