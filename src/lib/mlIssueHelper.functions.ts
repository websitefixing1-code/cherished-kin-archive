import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const SUPABASE_URL = "https://iwcqutzgtpbdowghalnl.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3Y3F1dHpndHBiZG93Z2hhbG5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEwMDkxNDYsImV4cCI6MjA3NjU4NTE0Nn0.f_NA471WGd5doUunIq39i3kh1NXYA70g1vVwTJU70P4";

const Input = z.object({
  accessToken: z.string().min(20).max(4000),
  issue: z.string().trim().min(10).max(1500),
  orderNumber: z.string().trim().max(60).optional(),
});

const INSTRUCTIONS = `You are the Baba Gaming support assistant for Mobile Legends diamond top-ups.
You get the customer's issue plus their own recent order and payment records (JSON).
Explain clearly and kindly, in short plain language (under 180 words):
1. What the records show about their order/payment status.
2. The most likely explanation.
3. Concrete next steps (wait time, retry, check Player/Zone ID, or contact support via the Support Tickets page or WhatsApp with their order number).
Rules: Never promise a refund or delivery. Never invent data not in the records. If no matching record exists, say so and ask them to contact support with their payment reference. Never reveal internal error codes verbatim; summarize them.`;

async function rest(path: string, token: string) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  return (await res.json()) as Record<string, unknown>[];
}

const pick = (row: Record<string, unknown>, keys: string[]) =>
  Object.fromEntries(keys.filter((k) => k in row).map((k) => [k, row[k]]));

export const analyzeMlIssue = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    // Verify the caller; RLS then limits every read to their own rows.
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${data.accessToken}` },
    });
    if (!userRes.ok) return { ok: false as const, message: "Please sign in again to use the assistant." };
    const user = (await userRes.json()) as { id: string };
    const uid = encodeURIComponent(user.id);

    const [orders, ugOrders, payments] = await Promise.all([
      rest(`product_orders?user_id=eq.${uid}&product_category=eq.mobile_legends&order=created_at.desc&limit=5&select=*`, data.accessToken),
      rest(`ug_mlbb_orders?user_id=eq.${uid}&order=created_at.desc&limit=5&select=*`, data.accessToken),
      rest(`payments?user_id=eq.${uid}&order=created_at.desc&limit=5&select=*`, data.accessToken),
    ]);

    const context = {
      now: new Date().toISOString(),
      orders: orders.map((o) => pick(o, ["order_number", "package_name", "price", "status", "created_at", "updated_at", "admin_notes"])),
      topup_orders: ugOrders.map((o) =>
        pick(o, ["order_number", "product_name", "diamonds", "status", "payment_method", "paid_at", "error_message", "customer_refunded", "created_at", "completed_at", "failed_at"]),
      ),
      payments: payments.map((p) => pick(p, ["order_id", "amount", "status", "purpose", "credited", "created_at", "updated_at"])),
    };

    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) return { ok: false as const, message: "The assistant is not configured yet. Please contact support." };

    const { createOpenAI } = await import("@ai-sdk/openai");
    const { streamText } = await import("ai");
    const provider = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    });

    let failure: unknown;
    const result = streamText({
      model: provider.responses("openai/gpt-6-astra"),
      instructions: INSTRUCTIONS,
      maxRetries: 0,
      messages: [
        {
          role: "user",
          content: `Customer issue: ${data.issue}\nOrder number mentioned: ${data.orderNumber || "none"}\nRecords:\n${JSON.stringify(context)}`,
        },
      ],
      onError: ({ error }) => { failure = error; },
      providerOptions: {
        openai: {
          store: false,
          forceReasoning: true,
          reasoningEffort: "low",
          reasoningSummary: "auto",
          include: ["reasoning.encrypted_content"],
        },
      },
    });

    let text = "";
    try {
      text = await result.text;
    } catch (e) {
      failure = e;
    }
    if (failure || !text.trim()) {
      const status = (failure as { statusCode?: number })?.statusCode;
      console.error("ML issue assistant failed", status, failure);
      const message =
        status === 429 ? "The assistant is busy right now. Please try again in a minute."
        : status === 402 ? "The assistant is temporarily unavailable. Please contact support."
        : "We couldn't analyze your issue right now. Please contact support.";
      return { ok: false as const, message };
    }
    return { ok: true as const, answer: text.trim(), recordsFound: orders.length + ugOrders.length + payments.length };
  });
