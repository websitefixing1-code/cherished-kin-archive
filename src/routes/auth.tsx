import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/auth")({
  beforeLoad: () => {
    throw redirect({ to: "/login" });
  },
  head: () => ({
    meta: [
      { title: "Sign in — Baba Gaming" },
      { name: "description", content: "Continue to the Baba Gaming sign-in page." },
      { property: "og:title", content: "Sign in — Baba Gaming" },
      { property: "og:description", content: "Continue to the Baba Gaming sign-in page." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
