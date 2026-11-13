import { createFileRoute } from "@tanstack/react-router";
import HelpSupport from "@/views/HelpSupport";

export const Route = createFileRoute("/help-support")({
  head: () => ({
    meta: [
      { title: "Help & Support — Baba Gaming" },
      { name: "description", content: "Get help from Baba Gaming 24/7 via WhatsApp, email or live support chat." },
      { property: "og:title", content: "Help & Support — Baba Gaming" },
      { property: "og:description", content: "Get help from Baba Gaming 24/7 via WhatsApp, email or live support chat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HelpSupport,
});
