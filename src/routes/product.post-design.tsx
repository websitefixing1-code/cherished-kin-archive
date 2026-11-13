import { createFileRoute } from "@tanstack/react-router";
import PostDesign from "@/views/PostDesign";

export const Route = createFileRoute("/product/post-design")({
  head: () => ({
    meta: [
      { title: "Post Design — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Post Design — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <PostDesign />,
});
