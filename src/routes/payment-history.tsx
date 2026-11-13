import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/payment-history")({
  beforeLoad: () => {
    throw redirect({
      to: "/account",
      search: { tab: "wallet" },
    });
  },
  component: () => null,
});
