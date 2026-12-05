import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/email-dispatch")({
  server: { handlers: { POST: async ({ request }) => {
    const secret = process.env['EMAIL_WORKER_SECRET'];
    const authorization = request.headers.get("authorization");
    if (!secret || !authorization) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const digest = async (value: string) => new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)));
    const [expected,received] = await Promise.all([digest(`Bearer ${secret}`),digest(authorization)]);
    let difference = 0;
    for (let index=0;index<expected.length;index++) difference |= (expected[index] ?? 0) ^ (received[index] ?? 0);
    if (difference !== 0) return Response.json({ error: "Unauthorized" }, { status: 401 });
    try {
      const { dispatchEmails } = await import("@/lib/email/dispatch.server");
      const result = await dispatchEmails({ worker: secret, gateway: process.env['LOVABLE_API_KEY'] ?? "", gmail: process.env['GOOGLE_MAIL_API_KEY'] ?? "" });
      return Response.json(result, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      console.error("Email dispatch failed",error);
      return Response.json({ error: "Email sending is temporarily unavailable." }, { status: 503 });
    }
  } } },
});