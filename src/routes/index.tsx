import { createFileRoute } from "@tanstack/react-router";
import Index from "@/views/Index";
import { PRODUCTION_ORIGIN } from "@/config/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Baba Gaming — Instant Game Top-Ups & Subscriptions" },
      { name: "description", content: "Instant top-ups for Free Fire, PUBG Mobile, Mobile Legends, Roblox and more, plus Netflix, Spotify, YouTube and ChatGPT subscriptions." },
      { property: "og:title", content: "Baba Gaming — Instant Game Top-Ups & Subscriptions" },
      { property: "og:description", content: "Instant top-ups for Free Fire, PUBG Mobile, Mobile Legends, Roblox and more, plus Netflix, Spotify, YouTube and ChatGPT subscriptions." },
      { property: "og:url", content: PRODUCTION_ORIGIN },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: PRODUCTION_ORIGIN }],
  }),
  component: () => <Index />,
});
