import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { encryptPayload, SEAMLESS_URL } from "../_shared/ez2topup.ts";
import { FRIENDLY, logPaymentEvent } from "../_shared/paymentLog.ts";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const fail = (code: string, status: number, order_id?: string) => json({ error: FRIENDLY[code] ?? FRIENDLY.unknown, code, order_id }, status);

const CATEGORIES = new Set(["freefire", "tiktok", "netflix", "garena", "youtube", "smilecoin", "chatgpt", "unipin", "other", "design", "mobile_legends", "roblox", "pubg"]);
// deno-lint-ignore no-explicit-any
const cleanOrder = (o: any) => {
  if (!o || typeof o !== "object") return null;
  const qty = Number(o.quantity);
  if (!CATEGORIES.has(String(o.product_category)) || !Number.isFinite(qty) || qty <= 0 || qty > 100000) return null;
  const s = (v: unknown, n = 120) => (typeof v === "string" ? v.slice(0, n) : null);
  return {
    product_category: String(o.product_category), product_name: s(o.product_name), package_name: s(o.package_name),
    quantity: qty, product_details: o.product_details && typeof o.product_details === "object" ? o.product_details : {},
    coupon_code: s(o.coupon_code, 40),
  };
};
/** Map a provider message to a short reason code. */
const reasonFor = (msg: string) =>
  /not enough wallet balance/i.test(msg) ? "merchant_balance_low"
  : /timed out|timeout|aborted/i.test(msg) ? "gateway_timeout"
  : /error sending request|connection|dns|refused|reset/i.test(msg) ? "gateway_unreachable"
  : "gateway_error";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  let orderId: string | null = null;
  const now = () => new Date().toISOString();
  try {
    const authHeader = req.headers.get("Authorization");
    let userId: string | null = null;
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.replace("Bearer ", "");
      try {
        const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
        const { data: claimsData } = await supabase.auth.getClaims(token);
        if (claimsData?.claims?.sub) userId = claimsData.claims.sub;
      } catch { /* fall through */ }
      if (!userId) {
        try { const { data } = await admin.auth.getUser(token); userId = data?.user?.id ?? null; } catch { /* guest */ }
      }
    }
    const body = await req.json().catch(() => ({}));
    const purpose = body.purpose === "product" ? "product" : "topup";
    const amount = Number(body.amount);
    const productName = typeof body.product_name === "string" ? body.product_name.slice(0, 120) : null;
    const productId = typeof body.product_id === "string" ? body.product_id.slice(0, 120) : null;
    const healthCheck = body.health_check === true && req.headers.get("x-internal-key") === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const siteUrl = "https://babagamingstore.com"; // never trust a browser-supplied return address
    if (!Number.isFinite(amount) || amount < 1 || amount > 500000) return fail("invalid_amount", 400);
    const roundedAmount = Math.round(amount * 100) / 100;
    const order = purpose === "product" ? cleanOrder(body.order) : null;
    if (purpose === "product" && !order) return json({ error: "Please select a valid package and try again.", code: "invalid_order" }, 400);
    if (!healthCheck && !userId) return json({ error: "Please sign in again to pay for this order.", code: "not_signed_in" }, 401);
    if (!healthCheck) {
      const { data: state, error } = await admin.from("payment_method_status").select("enabled").eq("method", "qr_pay").single();
      if (error || !state?.enabled) return json({ error: "QR Pay is temporarily unavailable. Please use Wallet Pay.", code: "qr_paused" }, 503);
    }
    if (order) {
      const purchaseQuantity = Number(order.product_details.purchase_quantity ?? 1);
      if (!Number.isInteger(purchaseQuantity) || purchaseQuantity < 1 || purchaseQuantity > 100) return fail("invalid_amount", 400);
      const { data: price, error } = await admin.from("game_product_prices").select("price").eq("game", order.product_category).eq("package_name", order.package_name).eq("is_active", true).single();
      if (error || !price || Math.abs(Number(price.price) * purchaseQuantity - roundedAmount) > 0.01) return json({ error: "This package price has changed. Please refresh and try again.", code: "price_mismatch" }, 400);
    }

    // Order ID = payment remark: BG + 6 digits, the same value in QR, gateway, DB, callback and admin.
    const requested = typeof body.order_id === "string" && /^BG\d{6}$/.test(body.order_id.trim()) ? body.order_id.trim() : null;
    const genId = () => "BG" + String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    const meta = { user_agent: req.headers.get("user-agent")?.slice(0, 200) ?? null, purpose, product_id: productId, amount: roundedAmount, health_check: healthCheck || undefined };
    let remarks = "";
    let insertError: unknown = null;
    for (let attempt = 0; attempt < 10; attempt++) {
      orderId = attempt === 0 && requested ? requested : genId();
      remarks = orderId;
      // The order is stored with the payment in one step, so nothing has to be linked afterwards.
      const { error } = await admin.from("payments").insert({
        user_id: userId, order_id: orderId, purpose, product_id: productId, product_name: productName,
        amount: roundedAmount, remarks, payment_status: "PENDING", attempt_count: 1,
        request_metadata: { ...meta, order_id: orderId, remarks, ...(order ? { order } : {}) },
        order_status: order ? "awaiting_payment" : null,
        expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      });
      insertError = error;
      if (!error) break;
      if ((error as { code?: string }).code !== "23505") break;
    }
    if (insertError) {
      console.error("payment insert failed", insertError);
      orderId = null;
      return fail("save_failed", 500);
    }
    await logPaymentEvent(admin, { order_id: orderId, user_id: userId, source: "create-payment", event_type: "created", status_after: "PENDING", request: meta });

    const markFailed = async (code: string, message: string, http: number | null, response: unknown) => {
      await admin.from("payments").update({
        payment_status: "FAILED", failure_reason: code, error_code: code, error_message: message.slice(0, 1000),
        http_status: http, payment_response: response ?? null, updated_at: now(),
      }).eq("order_id", orderId);
      await logPaymentEvent(admin, { order_id: orderId!, user_id: userId, source: "create-payment", event_type: "qr_failed", status_before: "PENDING", status_after: "FAILED", http_status: http, error_code: code, error_message: message, response });
      if (!healthCheck) {
        try {
          await admin.from("payment_health_checks").insert({
            source: "live", method: "qr_pay", check_name: "Customer QR payment", ok: false,
            product_category: order?.product_category ?? productId, package_name: order?.package_name ?? productName,
            error_message: message.slice(0, 1000), reason: reasonFor(message), details: { order_id: orderId, amount: roundedAmount, http_status: http },
          });
        } catch { /* monitoring must never break payments */ }
      }
    };

    const apiToken = Deno.env.get("EZ2TOPUP_API_TOKEN")?.trim();
    const secretKey = Deno.env.get("EZ2TOPUP_SECRET_KEY")?.trim();
    if (!apiToken || !secretKey) {
      await markFailed("not_configured", "EZ2TOPUP_API_TOKEN / EZ2TOPUP_SECRET_KEY missing", null, null);
      return fail("not_configured", 503, orderId);
    }
    const callbackUrl = Deno.env.get("SUPABASE_URL") + "/functions/v1/payment-callback";
    const returnUrl = siteUrl + "/pay/" + orderId;
    let safeRequest: Record<string, unknown> = {};

    // A timeout is ambiguous: never repeat a provider creation without a documented idempotency guarantee.
    let ezRes: Response | null = null;
    const started = Date.now();
    let lastErr = "";
    for (const timeoutMs of [25000]) {
      const ts = Math.floor(Date.now() / 1000);
      const encToken = await encryptPayload({ api_token: apiToken, amount: roundedAmount.toFixed(2), order_id: orderId, remarks, callback_url: callbackUrl, return_url: returnUrl, _ts: ts }, secretKey);
      safeRequest = { url: SEAMLESS_URL, amount: roundedAmount.toFixed(2), order_id: orderId, remarks, callback_url: callbackUrl, return_url: returnUrl, _ts: ts };
      try {
        ezRes = await fetch(SEAMLESS_URL, {
          signal: AbortSignal.timeout(timeoutMs), method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "token=" + encodeURIComponent(encToken),
        });
        break;
      } catch (e) {
        lastErr = (e as Error)?.message ?? String(e);
        await logPaymentEvent(admin, { order_id: orderId!, user_id: userId, source: "create-payment", event_type: "gateway_retry", error_code: "gateway_timeout", error_message: lastErr });
      }
    }
    if (!ezRes) {
      await admin.from("payments").update({ verification_status: "provider_unreachable", error_code: "gateway_timeout", error_message: lastErr.slice(0, 1000), updated_at: now() }).eq("order_id", orderId).eq("payment_status", "PENDING");
      if (!healthCheck) await admin.from("payment_health_checks").insert({ source: "live", method: "qr_pay", check_name: "Customer QR payment", ok: false, reason: "gateway_timeout", error_message: lastErr.slice(0, 1000), product_category: order?.product_category ?? productId, package_name: order?.package_name ?? productName, details: { order_id: orderId } });
      return json({ order_id: orderId, amount: roundedAmount, remarks, qr_payload: null, payment_url: returnUrl, status: "PENDING", mode: "seamless", order_linked: !!order, message: "We could not confirm this payment request. Check its status before trying again." });
    }
    const text = await ezRes.text();
    // deno-lint-ignore no-explicit-any
    let ezJson: any = {};
    try { ezJson = JSON.parse(text); } catch { ezJson = { raw: text.slice(0, 2000) }; }
    ezJson.__http_status = ezRes.status;
    ezJson.__elapsed_ms = Date.now() - started;
    if (!ezRes.ok || ezJson.success === false) {
      const message = String(ezJson.error || ezJson.message || `HTTP ${ezRes.status}`);
      const code = reasonFor(message) === "merchant_balance_low" ? "merchant_balance_low" : "gateway_error";
      await markFailed(code, message, ezRes.status, ezJson);
      return fail(code, 503, orderId);
    }
    const rawQr = ezJson.qrBase64 ?? ezJson.qr ?? ezJson.qr_string ?? ezJson.qrCode ?? ezJson.qr_data ?? null;
    const qrPayload = typeof rawQr === "string" && rawQr.length > 0 ? (/^(data:|http)/i.test(rawQr) || rawQr.length < 256 ? rawQr : "data:image/png;base64," + rawQr) : null;
    if (!qrPayload) {
      const providerMsg = String(ezJson.error || ezJson.message || `HTTP ${ezRes.status}, no QR in response`);
      let code = ezJson.success === false || !ezRes.ok ? "gateway_error" : "no_qr_returned";
      if (reasonFor(providerMsg) === "merchant_balance_low") code = "merchant_balance_low";
      await markFailed(code, providerMsg + (ezJson.error_code ? ` [${ezJson.error_code}]` : ""), ezRes.status, ezJson);
      if (code === "merchant_balance_low") return json({ error: "QR Pay is temporarily unavailable. No money was taken. Please use Wallet Pay or try again later.", code, order_id: orderId }, 503);
      return fail(code, 502, orderId);
    }
    const paymentUrl = siteUrl + "/pay/" + orderId;
    const { error: saveError } = await admin.from("payments").update({ qr_payload: qrPayload, payment_url: paymentUrl, payment_response: ezJson, http_status: ezRes.status, updated_at: now() }).eq("order_id", orderId);
    if (saveError) throw saveError;
    await logPaymentEvent(admin, { order_id: orderId, user_id: userId, source: "create-payment", event_type: "qr_generated", status_after: "PENDING", http_status: ezRes.status, request: safeRequest, response: { ...ezJson, qrBase64: undefined, qr: undefined } });
    return json({ order_id: orderId, amount: roundedAmount, remarks, qr_payload: qrPayload, payment_url: paymentUrl, status: "PENDING", mode: "seamless", order_linked: !!order });
  } catch (error) {
    const msg = (error as Error)?.message ?? String(error);
    console.error("create-payment error:", msg);
    if (orderId) {
      await admin.from("payments").update({ verification_status: "provider_unreachable", error_code: "unknown", error_message: msg.slice(0, 1000), updated_at: now() }).eq("order_id", orderId).in("payment_status", ["PENDING"]);
      await logPaymentEvent(admin, { order_id: orderId, source: "create-payment", event_type: "exception", error_code: "unknown", error_message: msg });
    }
    return fail("unknown", 500, orderId ?? undefined);
  }
});
