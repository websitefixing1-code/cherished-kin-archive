import { createFileRoute } from "@tanstack/react-router";
import ResetPassword from "@/views/ResetPassword";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — Baba Gaming" },
      { name: "description", content: "Set a new password for your Baba Gaming account." },
      { property: "og:title", content: "Reset password — Baba Gaming" },
      { property: "og:description", content: "Set a new password for your Baba Gaming account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});