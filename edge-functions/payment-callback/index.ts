import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { fetchProviderStatus, mapStatus } from "../_shared/ez2topup.ts";
import { logPaymentEvent } from "../_shared/paymentLog.ts";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  let orderId: string | null = null;
  try {
    const url = new URL(req.url);
    const raw = await req.text().catch(() => "");
    // deno-lint-ignore no-explicit-any
    let body: any = {};
    try { body = raw ? JSON.parse(raw) : {}; } catch { body = Object.fromEntries(new URLSearchParams(raw)); }
    orderId = url.searchParams.get("order_id") ?? body.order_id ?? body.orderId ?? null;
    if (typeof orderId !== "string" || orderId.length > 64 || !/^[A-Za-z0-9-]+$/.test(orderId)) return json({ error: "Invalid order" }, 400);
    const { data: payment } = await admin.from("payments").select("order_id,user_id,payment_status,qr_scanned,credited,callback_count").eq("order_id", orderId).maybeSingle();
    if (!payment) return json({ error: "Unknown order" }, 404);
    const received = { query: Object.fromEntries(url.searchParams), body };
    await admin.from("payments").update({ callback_count: (payment.callback_count ?? 0) + 1, last_callback_payload: received, last_callback_at: new Date().toISOString() }).eq("order_id", orderId);
    const log = (e: Record<string, unknown>) => logPaymentEvent(admin, { order_id: orderId!, user_id: payment.user_id, source: "payment-callback", status_before: payment.payment_status, event_type: "callback", ...e } as never);

    if (payment.credited || payment.payment_status === "SUCCESS") {
      await log({ event_type: "callback_duplicate", status_after: payment.payment_status, request: received });
      return json({ received: true, already: true });
    }

    // Never trust the callback body — always re-verify with the provider.
    let prov;
    try { prov = await fetchProviderStatus(orderId); }
    catch (e) {
      await admin.from("payments").update({ verification_status: "provider_unreachable", error_code: "verify_timeout", error_message: (e as Error)?.message ?? "verify failed", last_checked_at: new Date().toISOString() }).eq("order_id", orderId);
      await log({ event_type: "verify_failed", error_code: "verify_timeout", error_message: (e as Error)?.message, request: received });
      return json({ received: false }, 503); // provider will retry
    }
    const status = mapStatus(prov?.paymentStatus, prov?.qrScanned);
    await admin.from("payments").update({ verification_status: "verified_" + status.toLowerCase(), last_checked_at: new Date().toISOString() }).eq("order_id", orderId);
    if (status === "SUCCESS") {
      const { data: r, error: rpcErr } = await admin.rpc("complete_ez_payment", { p_order_id: orderId, p_provider_reference: prov.transaction_id ?? null, p_response: prov });
      if (rpcErr) throw rpcErr;
      await log({ event_type: "payment_success", status_after: "SUCCESS", request: received, response: { provider: prov, completion: r } });
      if (r?.mlbb) {
        const { data: ml } = await admin.from("ug_mlbb_orders").select("id").eq("payment_order_id", orderId).maybeSingle();
        if (ml) await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/ug-mlbb`, {
          method: "POST", signal: AbortSignal.timeout(20000),
          headers: { "Content-Type": "application/json", "x-internal-key": Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")! },
          body: JSON.stringify({ action: "internal-submit", id: ml.id }),
        }).catch((e) => log({ event_type: "order_submit_failed", error_code: "mlbb_submit", error_message: (e as Error)?.message })); // retried later by refresh-pending
      }
      const { data: prodOrder } = await admin.from("product_orders").select("id,product_category,status").eq("order_number", orderId).maybeSingle();
      if (prodOrder && prodOrder.product_category === "mobile_legends" && prodOrder.status === "pending") {
        await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/ug-mlbb`, {
          method: "POST", signal: AbortSignal.timeout(25000),
          headers: { "Content-Type": "application/json", "x-internal-key": Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")! },
          body: JSON.stringify({ action: "process-product-order", id: prodOrder.id }),
        }).catch((e) => log({ event_type: "order_submit_failed", error_code: "mlbb_prod_submit", error_message: (e as Error)?.message }));
      }
    } else if (status === "FAILED") {
      await admin.from("payments").update({ payment_status: "FAILED", failure_reason: "provider_failed", error_code: "provider_failed", error_message: String(prov?.message ?? "Provider reported failure"), provider_payment_status: 2, payment_response: prov, updated_at: new Date().toISOString() }).eq("order_id", orderId).in("payment_status", ["PENDING", "SCANNED"]);
      await log({ event_type: "payment_failed", status_after: "FAILED", error_code: "provider_failed", error_message: prov?.message, request: received, response: prov });
    } else {
      if (status === "SCANNED" && !payment.qr_scanned) {
        await admin.from("payments").update({ payment_status: "SCANNED", qr_scanned: true, qr_scanned_at: new Date().toISOString(), payment_response: prov, updated_at: new Date().toISOString() }).eq("order_id", orderId).eq("payment_status", "PENDING");
      }
      await log({ event_type: "callback_" + status.toLowerCase(), status_after: status, request: received, response: prov });
    }
    return json({ received: true });
  } catch (e) {
    const msg = (e as Error)?.message ?? String(e);
    console.error("payment-callback error", msg);
    if (orderId) await logPaymentEvent(admin, { order_id: orderId, source: "payment-callback", event_type: "exception", error_code: "callback_error", error_message: msg });
    return json({ received: false }, 500); // provider will retry
  }
});
