import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { fetchProviderStatus, mapStatus } from "../_shared/ez2topup.ts";
import { FRIENDLY, logPaymentEvent } from "../_shared/paymentLog.ts";
import { shouldCloseUnissuedQr } from "../_shared/providerVerification.ts";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const EXPIRY_GRACE_MS = 5 * 60_000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  let orderId: string | null = null;
  try {
    const url = new URL(req.url);
    orderId = url.searchParams.get("order_id");
    if (!orderId && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      orderId = typeof body.order_id === "string" ? body.order_id : null;
    }
    if (!orderId || orderId.length > 64 || !/^[A-Za-z0-9-]+$/.test(orderId)) return json({ error: "We couldn't find this payment.", code: "invalid_order" }, 400);
    const load = async () => (await admin.from("payments").select("order_id,user_id,amount,payment_status,qr_scanned,credited,completed_at,expires_at,failure_reason,verification_status,qr_payload").eq("order_id", orderId).maybeSingle()).data;
    // deno-lint-ignore no-explicit-any
    const dto = (p: any, extra: Record<string, unknown> = {}) => ({
      order_id: p.order_id, amount: Number(p.amount), status: p.payment_status, qr_scanned: Boolean(p.qr_scanned),
      credited: Boolean(p.credited), completed_at: p.completed_at, failure_reason: p.failure_reason ?? null, ...extra,
    });
    let payment = await load();
    if (!payment) return json({ error: "We couldn't find this payment.", code: "not_found" }, 404);
    if (payment.payment_status === "SUCCESS" || (payment.payment_status === "FAILED" && !["expired", "gateway_timeout", "unknown"].includes(payment.failure_reason))) return json(dto(payment));
    const log = (e: Record<string, unknown>) => logPaymentEvent(admin, { order_id: orderId!, user_id: payment!.user_id, source: "payment-status", status_before: payment!.payment_status, event_type: "check", ...e } as never);

    // deno-lint-ignore no-explicit-any
    let prov: any;
    try { prov = await fetchProviderStatus(orderId); }
    catch (e) {
      const msg = (e as Error)?.message ?? "unreachable";
      // Only log the first failure in a row to avoid flooding while the page polls.
      if (payment.verification_status !== "provider_unreachable") await log({ event_type: "verify_failed", error_code: "verify_timeout", error_message: msg });
      await admin.from("payments").update({ verification_status: "provider_unreachable", error_code: "verify_timeout", error_message: msg.slice(0, 1000), last_checked_at: new Date().toISOString() }).eq("order_id", orderId);
      // QR creation timed out, so no QR exists and nothing can be paid: close it after expiry instead of leaving it Pending forever.
      // failure_reason "gateway_timeout" keeps it reconcilable if the provider ever reports it paid.
      if (payment.payment_status === "PENDING" && shouldCloseUnissuedQr(payment.qr_payload != null, payment.expires_at, Date.now(), EXPIRY_GRACE_MS)) {
        await admin.from("payments").update({ payment_status: "FAILED", failure_reason: "gateway_timeout", error_code: "gateway_timeout", error_message: "QR was never issued; closed after expiry", updated_at: new Date().toISOString() }).eq("order_id", orderId).eq("payment_status", "PENDING").is("qr_payload", null);
        await log({ event_type: "payment_expired", status_after: "FAILED", error_code: "gateway_timeout", error_message: "QR never issued" });
        payment = await load();
        if (payment) return json(dto(payment));
        return json({ error: FRIENDLY.verify_pending }, 503);
      }
      return json(dto(payment, { provider_unreachable: true, message: FRIENDLY.verify_pending })); // keep waiting, never assume success
    }

    const live = mapStatus(prov?.paymentStatus, prov?.qrScanned);
    const nowIso = new Date().toISOString();
    await admin.from("payments").update({ verification_status: "verified_" + live.toLowerCase(), last_checked_at: nowIso }).eq("order_id", orderId);
    if (live === "SUCCESS") {
      const { data: r, error } = await admin.rpc("complete_ez_payment", { p_order_id: orderId, p_provider_reference: prov.rrn ?? prov.transaction_id ?? null, p_response: prov });
      await log({ event_type: error ? "completion_error" : "payment_success", status_after: error ? payment.payment_status : "SUCCESS", error_message: error?.message, response: { provider: prov, completion: r } });
      if (error || r?.ok !== true) {
        await admin.from("payments").update({ verification_status: "needs_review", error_code: r?.error ?? "completion_error", last_checked_at: nowIso }).eq("order_id", orderId);
        return json(dto(payment, { message: FRIENDLY.verify_pending }));
      }
      
      // Auto-submit MLBB top-up if this payment is for Mobile Legends
      if (r?.mlbb || payment.purpose === "mlbb") {
        const { data: ml } = await admin.from("ug_mlbb_orders").select("id").eq("payment_order_id", orderId).maybeSingle();
        if (ml) await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/ug-mlbb`, {
          method: "POST", signal: AbortSignal.timeout(25000),
          headers: { "Content-Type": "application/json", "x-internal-key": Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")! },
          body: JSON.stringify({ action: "internal-submit", id: ml.id }),
        }).catch((e) => log({ event_type: "order_submit_failed", error_code: "mlbb_submit", error_message: (e as Error)?.message }));
      }

      const { data: prodOrder } = await admin.from("product_orders").select("id,product_category,status").eq("order_number", orderId).maybeSingle();
      if (prodOrder && prodOrder.product_category === "mobile_legends" && prodOrder.status === "pending") {
        await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/ug-mlbb`, {
          method: "POST", signal: AbortSignal.timeout(25000),
          headers: { "Content-Type": "application/json", "x-internal-key": Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")! },
          body: JSON.stringify({ action: "process-product-order", id: prodOrder.id }),
        }).catch((e) => log({ event_type: "order_submit_failed", error_code: "mlbb_prod_submit", error_message: (e as Error)?.message }));
      }
    } else if (live === "FAILED") {
      await admin.from("payments").update({ payment_status: "FAILED", failure_reason: "provider_failed", error_code: "provider_failed", error_message: String(prov.message || "Payment cancelled or failed"), payment_response: prov, updated_at: nowIso }).eq("order_id", orderId).in("payment_status", ["PENDING", "SCANNED"]);
      await log({ event_type: "payment_failed", status_after: "FAILED", error_code: "provider_failed", error_message: prov.message, response: prov });
    } else if (payment.expires_at && new Date(payment.expires_at).getTime() + EXPIRY_GRACE_MS < Date.now()) {
      await admin.from("payments").update({ payment_status: "FAILED", failure_reason: "expired", error_code: "expired", error_message: "No confirmed payment before expiry", payment_response: prov, updated_at: nowIso }).eq("order_id", orderId).in("payment_status", ["PENDING", "SCANNED"]);
      await log({ event_type: "payment_expired", status_after: "FAILED", error_code: "expired", response: prov });
    } else if (live === "SCANNED" && !payment.qr_scanned) {
      await admin.from("payments").update({ qr_scanned: true, qr_scanned_at: nowIso, payment_status: "SCANNED", updated_at: nowIso }).eq("order_id", orderId).eq("payment_status", "PENDING");
      await log({ event_type: "qr_scanned", status_after: "SCANNED", response: prov });
    }
    payment = await load();
    if (!payment) return json({ error: FRIENDLY.verify_pending }, 503);
    return json(dto(payment)); // always the database's verified state
  } catch (e) {
    const msg = (e as Error)?.message ?? String(e);
    console.error("payment-status error:", msg);
    if (orderId) await logPaymentEvent(admin, { order_id: orderId, source: "payment-status", event_type: "exception", error_code: "status_error", error_message: msg });
    return json({ error: FRIENDLY.verify_pending, code: "status_error" }, 500);
  }
});
