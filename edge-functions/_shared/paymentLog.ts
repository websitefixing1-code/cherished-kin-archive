// Full technical details for admins/support. Customers only ever get friendly text.
export const FRIENDLY: Record<string, string> = {
  gateway_timeout: "We couldn't reach the payment service right now. No money was taken. Please try again in a moment.",
  gateway_error: "The payment service had a problem creating your QR. No money was taken. Please try again.",
  no_qr_returned: "We couldn't create your payment QR. No money was taken. Please try again.",
  not_configured: "Payments are temporarily unavailable. Please try again later or contact support.",
  invalid_amount: "Please enter an amount between Rs 1 and Rs 500,000.",
  save_failed: "We couldn't start your payment. Please try again.",
  verify_pending: "We couldn't confirm your payment right now. Your payment status is being checked. Please wait a moment and try again if needed.",
  unknown: "Something went wrong on our side. No money was taken. Please try again or contact support.",
};

// deno-lint-ignore no-explicit-any
export const logPaymentEvent = async (admin: any, e: {
  order_id: string; source: string; event_type: string; user_id?: string | null;
  status_before?: string | null; status_after?: string | null; http_status?: number | null;
  error_code?: string | null; error_message?: string | null; request?: unknown; response?: unknown;
}) => {
  try {
    await admin.from("payment_events").insert({
      payment_order_id: e.order_id, user_id: e.user_id ?? null, source: e.source, event_type: e.event_type,
      status_before: e.status_before ?? null, status_after: e.status_after ?? null, http_status: e.http_status ?? null,
      error_code: e.error_code ?? null, error_message: e.error_message ? String(e.error_message).slice(0, 1000) : null,
      request: e.request ?? null, response: e.response ?? null,
    });
  } catch (err) { console.error("payment event log failed", (err as Error)?.message); }
};
