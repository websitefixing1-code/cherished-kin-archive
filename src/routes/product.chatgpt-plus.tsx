import { createFileRoute } from "@tanstack/react-router";
import ChatGPT from "@/views/ChatGPT";

export const Route = createFileRoute("/product/chatgpt-plus")({
  head: () => ({
    meta: [
      { title: "Chat G P T — Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
      { property: "og:title", content: "Chat G P T — Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium subscriptions at Baba Gaming." },
    ],
  }),
  component: () => <ChatGPT />,
});
