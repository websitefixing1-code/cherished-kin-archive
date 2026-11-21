import { disableMlbbAuto, isMlbbAccountUnavailable, isMlbbAutoEnabled, isMlbbCheckerUnavailable, withMlbbPlayerChecks } from "../_shared/mlbbMode.ts";
import { FRIENDLY as PAY_FRIENDLY, logPaymentEvent } from "../_shared/paymentLog.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { resolveUgProducts, classifyTopupResponse, decideOutcome, stateFromUgStatus, expandForPurchaseQuantity, ugCatalogIdForPackage, UG_MAX_RETRIES } from "./fulfillment.ts";
import { encryptPayload, fetchProviderStatus, getCredentials, SEAMLESS_URL, mapStatus } from "../_shared/ez2topup.ts";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version"
};
const BASE = "https://api.ugtopups.com";
const json = (b, status = 200)=>new Response(JSON.stringify(b), {
    status,
    headers: {
      ...cors,
      "Content-Type": "application/json"
    }
  });
// Simple per-instance limiter: stay under 30 req/min
const stamps = [];
async function throttle() {
  const now = Date.now();
  while(stamps.length && now - stamps[0] > 60_000)stamps.shift();
  if (stamps.length >= 28) await new Promise((r)=>setTimeout(r, 60_000 - (now - stamps[0]) + 50));
  stamps.push(Date.now());
}
const PERMANENT = new Set([
  "MISSING_CREDENTIALS",
  "INVALID_API_KEY",
  "INVALID_API_SECRET",
  "API_KEY_REVOKED",
  "RESELLER_INACTIVE",
  "SUBSCRIPTION_EXPIRED",
  "MISSING_PRODUCT",
  "MISSING_UID",
  "MISSING_ZONE",
  "INVALID_UID",
  "PRODUCT_NOT_FOUND",
  "INSUFFICIENT_BALANCE",
  "VERIFICATION_FAILED",
  "PROVIDER_ORDER_FAILED"
]);

const COMBO_MAP: Record<string, string[]> = {
  "MLBB-3WP": ["MLBB-02", "MLBB-02", "MLBB-02"],
  "3 Weekly Pass": ["MLBB-02", "MLBB-02", "MLBB-02"],
  "MLBB-343": ["MLBB-257", "MLBB-86"],
  "343 Diamonds": ["MLBB-257", "MLBB-86"],
  "MLBB-429": ["MLBB-257", "MLBB-172"],
  "429 Diamonds": ["MLBB-257", "MLBB-172"],
  "MLBB-514": ["MLBB-257", "MLBB-257"],
  "514 Diamonds": ["MLBB-257", "MLBB-257"],
  "MLBB-1050": ["MLBB-706", "MLBB-257", "MLBB-86"],
  "1050 Diamonds": ["MLBB-706", "MLBB-257", "MLBB-86"],
  "MLBB-1412": ["MLBB-706", "MLBB-706"],
  "1412 Diamonds": ["MLBB-706", "MLBB-706"],
};

async function ug(path, init = {}, auth = true, retries = 3) {
  const headers = {
    "Content-Type": "application/json",
    ...init.headers ?? {}
  };
  if (auth) {
    headers["X-API-KEY"] = Deno.env.get("UG_API_KEY") ?? "";
    headers["X-API-SECRET"] = Deno.env.get("UG_API_SECRET") ?? "";
  }
  let last = {
    status: 0,
    body: null
  };
  for(let i = 0; i <= retries; i++){
    await throttle();
    // The backend switch is checked at the actual send boundary, including every retry.
    if (path === "/v1/mlbb/topup") {
      const modeDb = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
      if (!(await isMlbbAutoEnabled(modeDb))) return { status: 200, body: { success: true, manual: true, status: "pending" } };
    }
    try {
      const res = await fetch(BASE + path, {
        ...init,
        headers,
        signal: AbortSignal.timeout(45_000)
      });
      const body = await res.json().catch(()=>({}));
      if (path === "/v1/mlbb/topup" && isMlbbAccountUnavailable(body)) {
        console.error("[MLBB-MODE] Provider account unavailable", res.status, JSON.stringify(body));
        const modeDb = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
        await disableMlbbAuto(modeDb, String(body.error.code));
        return { status: 200, body: { success: true, manual: true, status: "pending" } };
      }
      last = {
        status: res.status,
        body
      };
      const code = body?.error?.code;
      if (res.ok || PERMANENT.has(code) || res.status < 500 && res.status !== 429) return last;
    } catch (e) {
      last = {
        status: 0,
        body: {
          success: false,
          error: {
            code: "CONNECTION_ERROR",
            message: String(e)
          }
        }
      };
    }
    if (i < retries) await new Promise((r)=>setTimeout(r, 2 ** i * 1000 + Math.random() * 300));
  }
  return last;
}
const FRIENDLY = {
  VERIFICATION_FAILED: "We couldn't find that player. Please check the Player ID and Zone ID.",
  INVALID_UID: "Player ID must contain numbers only.",
  PRODUCT_NOT_FOUND: "This package is no longer available.",
  INSUFFICIENT_BALANCE: "This package is temporarily unavailable. Please try again later.",
  PROVIDER_UNAVAILABLE: "Delivery service is temporarily busy.",
  RATE_LIMITED: "Too many requests right now. Please try again in a minute.",
  SUBSCRIPTION_EXPIRED: "Mobile Legends top-ups are temporarily unavailable."
};
Deno.serve(async (req)=>{
  if (req.method === "OPTIONS") return new Response("ok", {
    headers: cors
  });
  const admin = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
  let body = {};
  try {
    body = await req.json();
  } catch  {}
  const action = String(body.action ?? "");
  const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
  const { data: u } = token ? await admin.auth.getUser(token) : {
    data: {
      user: null
    }
  };
  const user = u?.user ?? null;
  const isAdmin = async ()=>{
    const internalKey = req.headers.get("x-internal-key");
    if (internalKey && internalKey === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")) return true;
    if (token && token === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")) return true;
    if (!user) return false;
    for (const role of [
      "admin",
      "super_admin",
      "sub_admin",
      "developer"
    ]){
      const { data } = await admin.rpc("has_role", {
        _user_id: user.id,
        _role: role
      });
      if (data) return true;
    }
    return false;
  };
  const log = (id, status, note)=>admin.from("ug_mlbb_orders").select("timeline").eq("id", id).single().then(({ data })=>admin.from("ug_mlbb_orders").update({
        timeline: [
          ...data?.timeline ?? [],
          {
            at: new Date().toISOString(),
            status,
            note
          }
        ]
      }).eq("id", id));
  // Apply a UG order payload to our record; refund customer on failure/refund.
  async function applyStatus(orderId, st, p) {
    const now = new Date().toISOString();
    const patch = {
      status: st,
      updated_at: now,
      last_response: p
    };
    if (p?.order_id) patch.ug_order_id = p.order_id;
    if (p?.player_name) patch.player_name = p.player_name;
    if (p?.provider_reference) patch.provider_reference = p.provider_reference;
    if (p?.amount_charged != null) patch.amount_charged = p.amount_charged;
    if (st === "completed") patch.completed_at = p?.completed_at ?? now;
    if (st === "failed") patch.failed_at = p?.failed_at ?? now;
    if (p?.error) {
      patch.error_code = p.error.code ?? null;
      patch.error_message = p.error.message ?? String(p.error);
    }
    await admin.from("ug_mlbb_orders").update(patch).eq("id", orderId);
    await log(orderId, st, st === "completed" ? "Diamonds delivered" : `Status: ${st}${p?.error?.message ? " – " + p.error.message : ""}`);
    if (st === "failed" || st === "refunded") await admin.rpc("ug_refund_customer", {
      p_order: orderId,
      p_note: `Credits refunded (${st})`
    });
  }
  async function refresh(orderId) {
    const { data: o } = await admin.from("ug_mlbb_orders").select("*").eq("id", orderId).single();
    if (!o) return {
      error: "Order not found"
    };
    if (!o.ug_order_id || o.status === "refunded") return o;
    const r = await ug(`/v1/orders/${encodeURIComponent(o.ug_order_id)}`, {}, true, 2);
    if (r.body?.success && r.body.order) {
      if (r.body.order.status !== o.status) await applyStatus(o.id, r.body.order.status, r.body.order);
      else await admin.from("ug_mlbb_orders").update({
        last_response: r.body.order,
        updated_at: new Date().toISOString()
      }).eq("id", o.id);
    }
    const { data } = await admin.from("ug_mlbb_orders").select("*").eq("id", orderId).single();
    return data;
  }
  // Send a paid order to UG exactly once (atomic claim), same idempotency key forever.
  async function submit(orderId) {
    if (!(await isMlbbAutoEnabled(admin))) return;
    const { data: claimed } = await admin.rpc("ug_claim_submit", {
      p_order: orderId
    });
    if (!claimed) return;
    const { data: order } = await admin.from("ug_mlbb_orders").select("*").eq("id", orderId).single();
    await log(order.id, "processing", "Sent to UG TopUps");
    console.log(`[UG-TOPUP] Submitting MLBB order ${order.order_number} (${order.id}) for product ${order.product_id}, UID ${order.uid}, Zone ${order.zone_id}`);
    
    const items = COMBO_MAP[order.product_id] || [order.product_id];
    let allOk = true;
    let lastB = null;

    for (let i = 0; i < items.length; i++) {
      const subProdId = items[i];
      const subIdem = items.length === 1 ? order.idempotency_key : `${order.idempotency_key}_${i + 1}`;
      const subRef = items.length === 1 ? order.reseller_reference : `${order.reseller_reference}-${i + 1}`;

      const r = await ug("/v1/mlbb/topup", {
        method: "POST",
        headers: {
          "X-Idempotency-Key": subIdem
        },
        body: JSON.stringify({
          product_id: subProdId,
          uid: order.uid,
          zone_id: order.zone_id,
          reseller_reference: subRef,
          idempotency_key: subIdem
        })
      });

      const b = r.body ?? {};
      if (b.manual) {
        // Only release an entirely unsent order; partially sent combos need staff review.
        if (i === 0) await admin.from("ug_mlbb_orders").update({ status: "pending", attempts: 0, updated_at: new Date().toISOString() }).eq("id", order.id).eq("status", "processing");
        await log(order.id, i === 0 ? "pending" : "processing", "Automatic delivery stopped by backend Manual mode; complete manually.");
        return;
      }
      lastB = b;
      console.log(`[UG-TOPUP] Response for ${subRef} (${subProdId}): HTTP ${r.status}`, JSON.stringify(b));

      if (b.success || b.status === "completed") {
        await log(order.id, "processing", `Item ${i + 1}/${items.length} (${subProdId}) delivered: Ref ${b.order_id || b.provider_reference || "OK"}`);
      } else {
        allOk = false;
        if (b.error?.code === "CONNECTION_ERROR" || r.status >= 500 && !b.order_id && b.error?.code !== "PROVIDER_UNAVAILABLE") {
          await admin.from("ug_mlbb_orders").update({
            error_code: b.error?.code ?? "UNKNOWN",
            error_message: b.error?.message ?? "No response",
            last_response: b
          }).eq("id", order.id);
        } else {
          await applyStatus(order.id, "failed", { ...b, order_id: b.order_id });
        }
        break;
      }
    }

    if (allOk && lastB) {
      await applyStatus(order.id, lastB.status ?? "completed", lastB);
    }
  }

  // ---------------------------------------------------------------------------
  // Store orders (product_orders) → UG TopUps. Shared by Wallet Pay, QR Pay and
  // the two-minute background check. Rules live in ./fulfillment.ts (tested).
  // ---------------------------------------------------------------------------
  const ML_REVIEW_AFTER_MS = 10 * 60_000; // claimed but no saved UG reply → staff check
  const ML_SWEEP_MAX_AGE_MS = 24 * 60 * 60_000; // never auto-send orders older than a day

  async function loadPo(poId) {
    const key = String(poId ?? "").trim();
    if (!key) return null;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key);
    const q = admin.from("product_orders").select("*");
    const { data } = await (isUuid ? q.eq("id", key) : q.eq("order_number", key)).maybeSingle();
    return data;
  }

  async function poLog(po, action, description, metadata = {}) {
    try {
      await admin.from("activity_logs").insert({
        actor_id: po.user_id, actor_email: po.user_email, activity_type: "ug_topup", action, description,
        target_type: "order", target_id: po.id, metadata,
      });
    } catch {}
  }

  async function poNotify(po, title, message) {
    try { await admin.rpc("create_user_notification", { p_user_id: po.user_id, p_title: title, p_message: message, p_type: "order" }); } catch {}
  }

  const publicOrder = (o) => o;

  async function flagReview(po, meta, reason) {
    const now = new Date().toISOString();
    await admin.from("product_orders").update({
      status: "processing", failure_reason: reason, updated_at: now,
      metadata: { ...meta, ug_review: true, ug_review_reason: reason, ug_review_at: now },
    }).eq("id", po.id).in("status", ["pending", "processing"]);
    console.error(`[UG-TOPUP] ${po.order_number} needs staff review: ${reason}`);
    await poLog(po, "UG top-up needs review", `Order ${po.order_number}: ${reason}`, { items: meta.ug_items ?? [] });
    return { success: false, status: "processing", review: true, error: "Your order is being checked by our team. You will not be charged twice." };
  }

  // Apply the outcome of the items sent/checked so far.
  async function finishPo(po, meta, items, total) {
    const now = new Date().toISOString();
    const outcome = decideOutcome(items, total);
    const ugIds = items.map((i) => i.ugOrderId).filter(Boolean);
    const last = items[items.length - 1] ?? null;
    meta = { ...meta, ug_items: items, ug_total: total, ug_order_id: ugIds[ugIds.length - 1] ?? null, ug_order_ids: ugIds, ug_outcome: outcome, ug_checked_at: now };

    if (outcome === "completed") {
      meta = { ...meta, ug_completed: true, completed_automatically: true, automated_at: now, ug_review: false };
      const { data: done } = await admin.from("product_orders").update({
        status: "completed", completed_at: now, confirmed_at: now, updated_at: now, failure_reason: null,
        transaction_id: ugIds.join(" ").slice(0, 250) || null, metadata: meta,
      }).eq("id", po.id).eq("status", "processing").select("id");
      if (done?.length) {
        const d = po.product_details || {};
        await poNotify(po, "Diamonds Delivered!", `Your Mobile Legends order ${po.order_number} (${po.package_name}) was delivered to Player ID ${d.uid ?? d.userId ?? ""} (${d.zone_id ?? d.zoneId ?? ""}).`);
        await poLog(po, "Auto Top-Up Completed", `Order ${po.order_number} delivered automatically by UG (${ugIds.join(", ")})`, { ug_order_ids: ugIds });
      }
      return { success: true, status: "completed" };
    }
    if (outcome === "processing") {
      await admin.from("product_orders").update({ status: "processing", updated_at: now, metadata: meta }).eq("id", po.id).eq("status", "processing");
      return { success: true, status: "processing" };
    }
    if (outcome === "retry") {
      const retries = Number(meta.ug_retries ?? 0) + 1;
      if (retries > UG_MAX_RETRIES) return flagReview(po, meta, `UG kept refusing temporarily (${last?.code}). Deliver manually or retry later.`);
      await admin.from("product_orders").update({
        status: "pending", processing_started_at: null, updated_at: now,
        metadata: { ...meta, ug_items: [], ug_retries: retries, ug_last_error: last?.code ?? null },
      }).eq("id", po.id).eq("status", "processing");
      return { success: true, status: "pending", retry: true };
    }
    if (outcome === "refund") {
      const reason = `UG could not deliver this order (${last?.message || last?.code || "rejected"}).`;
      if (po.payment_method === "credit" && Number(po.credits_deducted) > 0) {
        const { data: refunded, error } = await admin.rpc("ug_refund_product_order", { p_order: po.id, p_reason: reason, p_meta: meta });
        if (error || !refunded) return flagReview(po, meta, `${reason} Automatic wallet refund did not run${error ? `: ${error.message}` : ""}.`);
        await poLog(po, "Auto Top-Up Refunded", `Order ${po.order_number}: ${reason} Rs ${po.credits_deducted} returned to wallet.`, { items });
        return { success: false, status: "canceled", refunded: true, error: `We couldn't deliver this pack right now. Rs ${po.credits_deducted} has been returned to your wallet.` };
      }
      return flagReview(po, meta, `${reason} Customer paid by QR – refund or deliver manually.`);
    }
    return flagReview(po, meta, last?.state === "uncertain"
      ? `No clear answer from UG (${last?.code ?? "unknown"}). Check UG before delivering – never resend blindly.`
      : `Only part of this order was delivered (${items.filter((i) => i.state === "completed" || i.state === "accepted").length}/${total}). Deliver the rest manually.`);
  }

  // Ask UG again about items it accepted but had not finished.
  async function refreshPo(po) {
    const meta = po.metadata || {};
    const items = Array.isArray(meta.ug_items) ? meta.ug_items.map((i) => ({ ...i })) : [];
    const total = Number(meta.ug_total) || items.length;
    if (po.status !== "processing" || meta.ug_review || !items.some((i) => i.state === "accepted" && i.ugOrderId)) {
      return { success: true, status: po.status };
    }
    for (const it of items) {
      if (it.state !== "accepted" || !it.ugOrderId) continue;
      const r = await ug(`/v1/orders/${encodeURIComponent(it.ugOrderId)}`, {}, true, 1);
      if (r.body?.success && r.body.order) {
        it.state = stateFromUgStatus(r.body.order.status);
        it.checked_status = r.body.order.status;
        if (it.state === "failed") { it.code = "UG_FAILED"; it.message = `UG marked ${it.ugOrderId} as ${r.body.order.status}`; }
      }
    }
    return finishPo(po, meta, items, total);
  }

  async function processProductOrder(poId) {
    const po = await loadPo(poId);
    if (!po) return { success: false, error: "Order not found" };
    if (po.product_category !== "mobile_legends") return { success: false, error: "Not a Mobile Legends order" };
    const out = async (res) => ({ ...res, order: publicOrder(await loadPo(po.id)) });
    if (po.status === "completed") return out({ success: true, already: true, status: "completed" });
    if (po.status === "canceled") return out({ success: false, status: "canceled", error: po.cancellation_reason || "This order was cancelled." });
    if (!(await isMlbbAutoEnabled(admin))) return out({ success: true, manual: true, status: po.status });
    if (po.status === "processing") return out(await refreshPo(po));
    if (po.status !== "pending") return out({ success: true, status: po.status });

    const meta = po.metadata || {};
    if (meta.manual_delivery) return out({ success: true, status: "pending", manual: true });

    // QR orders: only send when the payment provider confirmed the money.
    if (po.payment_method === "direct") {
      const payId = meta.payment_order_id || po.order_number;
      const { data: pay } = await admin.from("payments").select("payment_status").eq("order_id", payId).maybeSingle();
      if (pay?.payment_status !== "SUCCESS") return out({ success: false, status: "pending", error: "Payment not confirmed yet" });
    }

    const d = po.product_details || {};
    const resolved = resolveUgProducts(po.package_name, d.provider_product_id, d.unit_quantity ?? po.quantity);
    const items0 = resolved.kind === "auto" ? expandForPurchaseQuantity(resolved.items, d.purchase_quantity) : null;
    if (!items0) {
      const reason = resolved.kind === "manual" ? resolved.reason : "Too many packs in one order for automatic delivery";
      await admin.from("product_orders").update({ metadata: { ...meta, manual_delivery: true, manual_reason: reason }, updated_at: new Date().toISOString() }).eq("id", po.id).eq("status", "pending");
      return out({ success: true, status: "pending", manual: true });
    }

    // Atomic claim: only one caller (page, payment service, background check) can send.
    const claimedAt = new Date().toISOString();
    const baseMeta = { ...meta, ug_claimed_at: claimedAt, ug_items: [], ug_total: items0.length, ug_review: false };
    const { data: claimed } = await admin.from("product_orders").update({
      status: "processing", processing_started_at: claimedAt, updated_at: claimedAt, metadata: baseMeta,
    }).eq("id", po.id).eq("status", "pending").select("id");
    if (!claimed?.length) return out({ success: true, status: "processing", already: true });

    const uid = String(d.uid ?? d.userId ?? d.user_id ?? "").trim();
    const zone = String(d.zone_id ?? d.zoneId ?? "").trim();
    if (!/^\d{3,15}$/.test(uid) || !/^\d{1,8}$/.test(zone)) return out(await flagReview(po, baseMeta, "Missing or invalid Player ID / Zone ID"));

    console.log(`[UG-TOPUP] ${po.order_number} (${po.payment_method}) → ${items0.join(", ")} for ${uid} (${zone})`);
    const clean = String(po.order_number).replace(/[^A-Za-z0-9_]/g, "");
    const items = [];
    for (let i = 0; i < items0.length; i++) {
      const productId = items0[i];
      const idemKey = `po_${clean}_${i + 1}`;
      const ref = `${po.order_number}${items0.length > 1 ? `-${i + 1}` : ""}`;
      // retries = 0: a timed-out top-up is never resent automatically (double-delivery risk).
      const r = await ug("/v1/mlbb/topup", {
        method: "POST",
        headers: { "X-Idempotency-Key": idemKey },
        body: JSON.stringify({ product_id: productId, uid, zone_id: zone, reseller_reference: ref }),
      }, true, 0);
      if (r.body?.manual) {
        if (items.length) return out(await flagReview(po, { ...baseMeta, ug_items: items }, "Automatic mode turned OFF during delivery. Check delivered items and complete the remainder manually."));
        await admin.from("product_orders").update({ status: "pending", processing_started_at: null, metadata: meta, updated_at: new Date().toISOString() }).eq("id", po.id).eq("status", "processing");
        await poLog(po, "Manual delivery hold", "Backend Manual mode stopped automatic delivery before any provider request.");
        return out({ success: true, manual: true, status: "pending" });
      }
      const c = classifyTopupResponse(r.status, r.body);
      items.push({ ...c, product_id: productId, http: r.status, response: r.body, at: new Date().toISOString() });
      console.log(`[UG-TOPUP] ${ref} ${productId}: HTTP ${r.status} → ${c.state}${c.code ? ` (${c.code}: ${c.message})` : ""}`);
      await admin.from("product_orders").update({ metadata: { ...baseMeta, ug_items: items }, updated_at: new Date().toISOString() }).eq("id", po.id);
      if (c.state !== "completed" && c.state !== "accepted") break;
    }
    return out(await finishPo(po, baseMeta, items, items0.length));
  }

  // Background check: send paid unsent orders, re-check UG, flag stuck ones.
  async function sweepProductOrders(dryRun) {
    const since = new Date(Date.now() - ML_SWEEP_MAX_AGE_MS).toISOString();
    const report = { sent: [], rechecked: [], flagged: [], skipped_manual: 0 };
    const { data: pending } = await admin.from("product_orders").select("id,order_number,metadata,package_name,product_details,quantity,payment_method")
      .eq("product_category", "mobile_legends").eq("status", "pending").gte("created_at", since)
      .order("created_at", { ascending: true }).limit(15);
    for (const po of pending ?? []) {
      if (po.metadata?.manual_delivery) { report.skipped_manual++; continue; }
      if (dryRun) {
        const d = po.product_details || {};
        const r = resolveUgProducts(po.package_name, d.provider_product_id, d.unit_quantity ?? po.quantity);
        report.sent.push({ order: po.order_number, would_send: r.kind === "auto" ? r.items : null, manual: r.kind === "manual" ? r.reason : undefined });
        continue;
      }
      const res = await processProductOrder(po.id);
      report.sent.push({ order: po.order_number, status: res.status, manual: res.manual || undefined });
    }
    const { data: processing } = await admin.from("product_orders").select("*")
      .eq("product_category", "mobile_legends").eq("status", "processing").not("metadata->ug_claimed_at", "is", null)
      .order("updated_at", { ascending: true }).limit(20);
    for (const po of processing ?? []) {
      const meta = po.metadata || {};
      if (meta.ug_review) continue;
      const items = Array.isArray(meta.ug_items) ? meta.ug_items : [];
      if (items.some((i) => i.state === "accepted" && i.ugOrderId)) {
        if (dryRun) report.rechecked.push({ order: po.order_number });
        else report.rechecked.push({ order: po.order_number, ...(await refreshPo(po)) });
        continue;
      }
      const started = new Date(meta.ug_claimed_at || po.processing_started_at || po.updated_at).getTime();
      if (Date.now() - started > ML_REVIEW_AFTER_MS) {
        if (!dryRun) await flagReview(po, meta, "Sent to UG but no confirmation was saved. Check UG before delivering – never resend blindly.");
        report.flagged.push({ order: po.order_number });
      }
    }
    return report;
  }

  // Copy UG selling prices (UG tab) onto the storefront packs customers pay for.
  async function pushPricesToStore() {
    const [{ data: ugp }, { data: store }] = await Promise.all([
      admin.from("ug_admin_products").select("product_id,sell_price"),
      admin.from("game_product_prices").select("id,package_name,quantity,price").eq("game", "mobile_legends"),
    ]);
    const byId = new Map((ugp ?? []).map((p) => [p.product_id, Number(p.sell_price)]));
    const changes = [];
    for (const row of store ?? []) {
      const id = ugCatalogIdForPackage(row.package_name, row.quantity);
      const price = id ? byId.get(id) : undefined;
      if (!price || !(price > 0) || Number(row.price) === price) continue;
      const { error } = await admin.from("game_product_prices").update({ price, updated_at: new Date().toISOString() }).eq("id", row.id);
      if (!error) changes.push({ package: row.package_name, from: Number(row.price), to: price, ug_product: id });
    }
    return changes;
  }

  // Verify a direct payment with the provider (never trust the browser). Cancels unpaid/expired orders.
  async function checkPayment(o, userCancel) {
    if (!o.payment_order_id) {
      if (userCancel || Date.now() - new Date(o.created_at).getTime() > 20 * 60_000) await cancelUnpaid(o.id, userCancel ? "Cancelled by customer before payment" : "Payment was never started");
      return;
    }
    const { data: pay } = await admin.from("payments").select("*").eq("order_id", o.payment_order_id).single();
    let st = pay.payment_status;
    let prov = null;
    if (st !== "SUCCESS" && st !== "FAILED") {
      try {
        prov = await fetchProviderStatus(o.payment_order_id);
        st = mapStatus(prov.paymentStatus, prov.qrScanned);
      } catch  {}
    }
    if (st === "SUCCESS") {
      await admin.rpc("complete_ez_payment", {
        p_order_id: o.payment_order_id,
        p_provider_reference: prov?.transaction_id ?? null,
        p_response: prov
      });
    } else if (st === "FAILED") {
      await admin.from("payments").update({
        payment_status: "FAILED",
        failure_reason: "provider_failed",
        payment_response: prov ?? pay.payment_response,
        updated_at: new Date().toISOString()
      }).eq("order_id", o.payment_order_id);
      await cancelUnpaid(o.id, "Payment failed at the payment provider");
    } else if (userCancel || new Date(pay.expires_at).getTime() < Date.now() - 5 * 60_000) {
      await admin.from("payments").update({
        payment_status: "FAILED",
        failure_reason: userCancel ? "cancelled" : "expired",
        updated_at: new Date().toISOString()
      }).eq("order_id", o.payment_order_id).neq("payment_status", "SUCCESS");
      await cancelUnpaid(o.id, userCancel ? "Payment cancelled by customer" : "Payment expired");
    }
  }
  async function cancelUnpaid(id, note) {
    const { data } = await admin.from("ug_mlbb_orders").update({
      status: "cancelled",
      updated_at: new Date().toISOString(),
      error_message: note
    }).eq("id", id).eq("status", "awaiting_payment").is("paid_at", null).select("id");
    if (data?.length) await log(id, "cancelled", note + " – nothing was charged");
  }
  try {
    if (action === "processing-mode") {
      const auto_enabled = await isMlbbAutoEnabled(admin);
      return json({ success: true, auto_enabled, verification_required: auto_enabled });
    }
    if (action === "player-info") {
      const manualPlayer = () => json({ success: true, manual: true, verified: false, player_name: null, verification_required: false });
      const checkerUnavailable = async (reason) => {
        await disableMlbbAuto(admin, reason);
        return manualPlayer();
      };
      return await withMlbbPlayerChecks(admin,
        manualPlayer,
        async () => {
      const uid = String(body.uid ?? "").trim(), zone = String(body.zone_id ?? "").trim();
      if (!/^\d{3,15}$/.test(uid)) return json({ success: false, code: "INVALID_UID", message: "Please enter a valid Player ID (numbers only)." });
      if (!/^\d{1,8}$/.test(zone)) return json({ success: false, code: "INVALID_ZONE", message: "Please enter a valid Zone ID (numbers only)." });
      await throttle();
      if (!(await isMlbbAutoEnabled(admin))) return manualPlayer();
      let res, b;
      try {
        console.log(`[UG-VERIFY] Checking MLBB player UID ${uid}, Zone ${zone}`);
        res = await fetch(BASE + "/v1/player-info", {
          method: "POST",
          signal: AbortSignal.timeout(15_000),
          headers: {
            "Content-Type": "application/json",
            "X-API-KEY": Deno.env.get("UG_API_KEY") ?? "",
            "X-API-SECRET": Deno.env.get("UG_API_SECRET") ?? ""
          },
          body: JSON.stringify({ uid, zone_id: zone })
        });
        b = await res.json().catch(() => ({}));
      } catch (e) {
        const timeout = String(e).includes("TimeoutError") || String(e).toLowerCase().includes("timed out");
        console.error("[UG-VERIFY] player-info fetch error", String(e));
        return checkerUnavailable(timeout ? "TIMEOUT" : "CONNECTION_ERROR");
      }
      if (res.ok && b?.success && b?.player_name) {
        let cleanName = String(b.player_name).replace(/\+/g, " ").trim();
        try { cleanName = decodeURIComponent(cleanName); } catch {}
        console.log(`[UG-VERIFY] Success: UID ${uid} (${zone}) -> "${cleanName}"`);
        return json({ success: true, uid, zone_id: zone, player_name: cleanName });
      }
      const code = b?.error?.code ?? (res.ok ? "NO_NAME" : "HTTP_" + res.status);
      console.error("[UG-VERIFY] player-info failed", res.status, JSON.stringify(b));
      if (isMlbbCheckerUnavailable(res.status, String(code))) return checkerUnavailable(String(code));
      const msg = code === "PLAYER_NOT_FOUND" || code === "INVALID_UID" || code === "NO_NAME" || code === "VERIFICATION_FAILED"
        ? "No Mobile Legends account found with this Player ID and Zone ID. Please double-check both numbers."
        : res.status === 429 ? "Too many checks right now. Please wait a few seconds and try again."
        : b?.error?.message || "We couldn't verify this account right now. Please check your IDs and try again.";
      return json({ success: false, code: code === "NO_NAME" ? "PLAYER_NOT_FOUND" : code, message: msg });
        });
    }
    if (action === "products") {
      const { data } = await admin.from("ug_public_products").select("*").order("diamonds");
      return json({
        success: true,
        products: data ?? []
      });
    }
    const validateInput = ()=>{
      const productId = String(body.product_id ?? "");
      const uid = String(body.uid ?? "").trim();
      const zone = String(body.zone_id ?? "").trim();
      const idem = String(body.idempotency_key ?? "");
      const coupon = body.coupon ? String(body.coupon).trim().toUpperCase().slice(0, 30) : null;
      if (!/^\d{3,15}$/.test(uid)) return {
        err: "Player ID must be 3–15 digits."
      };
      if (!/^\d{1,8}$/.test(zone)) return {
        err: "Zone ID must be 1–8 digits."
      };
      if (coupon && !/^[A-Z0-9_-]{3,30}$/.test(coupon)) return {
        err: "This coupon code is not valid."
      };
      if (!/^[A-Za-z0-9_-]{16,80}$/.test(idem) || !productId || productId.length > 40) return {
        err: "Invalid request"
      };
      return {
        productId,
        uid,
        zone,
        idem,
        coupon
      };
    };
    const createErr = (m)=>m.includes("INSUFFICIENT_CREDITS") ? "Not enough credits. Please add credits first." : m.includes("PRODUCT_NOT_FOUND") ? FRIENDLY.PRODUCT_NOT_FOUND : m.includes("COUPON:") ? m.split("COUPON:")[1].trim() : "Could not create order.";
    const finalOrder = async (id)=>{
      const { data: fin } = await admin.from("ug_mlbb_orders").select("*").eq("id", id).single();
      const code = fin?.error_code;
      const failed = fin?.status === "failed" || fin?.status === "refunded";
      return {
        success: !failed,
        order: fin,
        error: failed ? (FRIENDLY[code ?? ""] ?? "Order failed.") + (fin?.customer_refunded ? " Rs " + fin.final_price + " has been returned to your wallet credits." : "") : undefined
      };
    };
    if (action === "quote") {
      if (!user) return json({
        success: false,
        error: "Please sign in"
      }, 401);
      const code = String(body.coupon ?? "").trim().toUpperCase();
      if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return json({
        success: false,
        error: "This coupon code is not valid."
      });
      const { data, error } = await admin.rpc("ug_coupon_quote", {
        p_user: user.id,
        p_code: code,
        p_product_id: String(body.product_id ?? ""),
        p_lock: false
      });
      if (error) throw error;
      return json(data.ok ? {
        success: true,
        code: data.code,
        original: data.original,
        discount: data.discount,
        final: data.final
      } : {
        success: false,
        error: data.error
      });
    }
    if (action === "topup") {
      if (!user) return json({
        success: false,
        error: "Please sign in"
      }, 401);
      const v = validateInput();
      if ("err" in v) return json({
        success: false,
        error: v.err
      }, 400);
      const { data: order, error } = await admin.rpc("ug_create_order", {
        p_user: user.id,
        p_product_id: v.productId,
        p_uid: v.uid,
        p_zone: v.zone,
        p_idem: v.idem,
        p_coupon: v.coupon,
        p_method: "wallet"
      });
      if (error) return json({
        success: false,
        error: createErr(error.message)
      }, 400);
      if (body.player_name) {
        await admin.from("ug_mlbb_orders").update({
          player_name: String(body.player_name).trim()
        }).eq("id", order.id);
      }
      await submit(order.id);
      return json(await finalOrder(order.id));
    }
    if (action === "pay") {
      // Direct payment: create (or reuse) the order, then a provider payment for the final price.
      if (!user) return json({
        success: false,
        error: "Please sign in"
      }, 401);
      const v = validateInput();
      if ("err" in v) return json({
        success: false,
        error: v.err
      }, 400);
      const { data: order, error } = await admin.rpc("ug_create_order", {
        p_user: user.id,
        p_product_id: v.productId,
        p_uid: v.uid,
        p_zone: v.zone,
        p_idem: v.idem,
        p_coupon: v.coupon,
        p_method: "direct"
      });
      if (error) return json({
        success: false,
        error: createErr(error.message)
      }, 400);
      if (body.player_name) {
        await admin.from("ug_mlbb_orders").update({
          player_name: String(body.player_name).trim()
        }).eq("id", order.id);
      }
      if (order.status !== "awaiting_payment") return json({
        success: true,
        order,
        already: true
      });
      let payId = order.payment_order_id;
      if (payId) {
        const { data: pay } = await admin.from("payments").select("payment_status,expires_at").eq("order_id", payId).maybeSingle();
        if (!pay || pay.payment_status === "FAILED" || new Date(pay.expires_at) < new Date()) {
          return json({
            success: false,
            error: "This payment has expired. Please start a new order.",
            order
          }, 400);
        }
      } else {
        let pe = null;
        for (let attempt = 0; attempt < 10; attempt++) {
          payId = "BG" + String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
          const r = await admin.from("payments").insert({
            user_id: user.id,
            order_id: payId,
            purpose: "mlbb",
            product_id: order.id,
            product_name: `Mobile Legends ${order.product_name}`,
            amount: order.final_price,
            remarks: payId,
            request_metadata: { order_id: payId, remarks: payId, mlbb_order_number: order.order_number },
            payment_status: "PENDING",
            expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString()
          });
          pe = r.error;
          if (!pe || pe.code !== "23505") break;
        }
        if (pe) throw pe;
        // Only one payment can ever be attached to an order
        const { data: linked } = await admin.from("ug_mlbb_orders").update({
          payment_order_id: payId
        }).eq("id", order.id).is("payment_order_id", null).select("id");
        if (!linked?.length) {
          await admin.from("payments").update({
            payment_status: "FAILED",
            failure_reason: "duplicate_request"
          }).eq("order_id", payId);
          const { data: o2 } = await admin.from("ug_mlbb_orders").select("payment_order_id").eq("id", order.id).single();
          payId = o2.payment_order_id;
        } else await log(order.id, "awaiting_payment", `Payment ${payId} created`);
      }
      const site = "https://babagamingstore.com"; // never trust a browser-supplied return address
      // Seamless JSON API (Self QR): get the QR and show it on our own payment page.
      const { data: existing } = await admin.from("payments").select("qr_payload").eq("order_id", payId).maybeSingle();
      if (!existing?.qr_payload) {
        const { apiToken, secretKey } = getCredentials();
        const token = await encryptPayload({
          api_token: apiToken.trim(),
          amount: Number(order.final_price).toFixed(2),
          order_id: payId,
          remarks: payId,
          callback_url: `${Deno.env.get("SUPABASE_URL")}/functions/v1/payment-callback`,
          return_url: `${site}/pay/${payId}`,
          _ts: Math.floor(Date.now() / 1000)
        }, secretKey.trim());
        let ezRes;
        try {
          ezRes = await fetch(SEAMLESS_URL, { signal: AbortSignal.timeout(15000),
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: "token=" + encodeURIComponent(token)
          });
        } catch (e) {
          await admin.from("payments").update({ attempt_count: 1, error_code: "gateway_timeout", error_message: String(e?.message ?? e).slice(0, 1000), updated_at: new Date().toISOString() }).eq("order_id", payId);
          await logPaymentEvent(admin, { order_id: payId, user_id: user.id, source: "ug-mlbb", event_type: "qr_failed", error_code: "gateway_timeout", error_message: e?.message });
          return json({ success: false, error: PAY_FRIENDLY.gateway_timeout, code: "gateway_timeout", order }, 504);
        }
        const ez = await ezRes.json().catch(()=>({}));
        ez.__http_status = ezRes.status;
        const raw = ez.qrBase64 ?? ez.qr ?? ez.qr_string ?? null;
        const qr = typeof raw === "string" && raw.length > 0 ? (/^(data:|http)/i.test(raw) || raw.length < 256 ? raw : "data:image/png;base64," + raw) : null;
        if (!qr) {
          const msg = String(ez.error || ez.message || "Payment provider error").slice(0, 300);
          await admin.from("payments").update({ error_code: "gateway_error", error_message: msg, http_status: ezRes.status, payment_response: ez, attempt_count: 1, updated_at: new Date().toISOString() }).eq("order_id", payId);
          await logPaymentEvent(admin, { order_id: payId, user_id: user.id, source: "ug-mlbb", event_type: "qr_failed", http_status: ezRes.status, error_code: "gateway_error", error_message: msg, response: ez });
          return json({ success: false, error: PAY_FRIENDLY.gateway_error, code: "gateway_error", order }, 502);
        }
        await admin.from("payments").update({ qr_payload: qr, payment_url: `${site}/pay/${payId}`, payment_response: ez, http_status: ezRes.status, attempt_count: 1, updated_at: new Date().toISOString() }).eq("order_id", payId);
        await logPaymentEvent(admin, { order_id: payId, user_id: user.id, source: "ug-mlbb", event_type: "qr_generated", status_after: "PENDING", http_status: ezRes.status, response: { ...ez, qrBase64: undefined, qr: undefined } });
      }
      return json({
        success: true,
        order,
        payment_order_id: payId
      });
    }
    if (action === "cancel") {
      if (!user) return json({
        success: false,
        error: "Please sign in"
      }, 401);
      const id = String(body.id ?? "");
      const { data: o } = await admin.from("ug_mlbb_orders").select("*").eq("id", id).eq("user_id", user.id).maybeSingle();
      if (!o) return json({
        success: false,
        error: "Not found"
      }, 404);
      if (o.status === "awaiting_payment") await checkPayment(o, true);
      return json({
        success: true,
        order: (await admin.from("ug_mlbb_orders").select("*").eq("id", id).single()).data
      });
    }
    if (action === "internal-submit") {
      const key = req.headers.get("x-internal-key");
      if (!key || key !== Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")) return json({
        success: false
      }, 403);
      if (body.product_order_id) {
        const res = await processProductOrder(String(body.product_order_id));
        return json(res, res.success ? 200 : 400);
      }
      await submit(String(body.id ?? ""));
      return json({
        success: true
      });
    }
    if (action === "process-product-order" || action === "topup-product-order") {
      const poId = String(body.id ?? body.product_order_id ?? "");
      if (!poId) return json({ success: false, error: "Missing order id" }, 400);
      if (!(await isMlbbAutoEnabled(admin))) return json({ success: true, manual: true, status: "pending" });

      // Verify access: service role, admin, or customer who owns the order
      const key = req.headers.get("x-internal-key");
      const isInternal = key && key === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      const isUserAdmin = await isAdmin();

      if (!isInternal && !isUserAdmin) {
        if (!user) return json({ success: false, error: "Please sign in" }, 401);
        const check = await loadPo(poId);
        if (!check || check.user_id !== user.id) {
          return json({ success: false, error: "Forbidden" }, 403);
        }
      }

      const res = await processProductOrder(poId);
      return json(res, res.success ? 200 : 400);
    }
    if (action === "status") {
      if (!user) return json({
        success: false,
        error: "Please sign in"
      }, 401);
      const { data: o } = await admin.from("ug_mlbb_orders").select("id,user_id").eq("id", String(body.id ?? "")).maybeSingle();
      if (!o || o.user_id !== user.id && !await isAdmin()) return json({
        success: false,
        error: "Not found"
      }, 404);
      const { data: full } = await admin.from("ug_mlbb_orders").select("*").eq("id", o.id).single();
      if (full.status === "awaiting_payment") await checkPayment(full, false);
      await submit(o.id);
      return json({
        success: true,
        order: await refresh(o.id)
      });
    }
    // ---- admin ----
    if (!await isAdmin()) return json({
      success: false,
      error: "Forbidden"
    }, 403);
    if (action === "balance") {
      const r = await ug("/v1/balance", {}, true, 1);
      return json(r.body?.success ? {
        success: true,
        balance: r.body.balance
      } : {
        success: false,
        error: r.body?.error ?? {
          message: "Unavailable"
        },
        http: r.status
      });
    }
    if (action === "health") {
      const t = Date.now();
      const p = await ug("/v1/products", {}, false, 0);
      const b = await ug("/v1/balance", {}, true, 0);
      // Orders can only be trusted as working if the latest provider attempt did not fail for an account-level reason.
      const { data: last } = await admin.from("ug_mlbb_orders").select("error_code,error_message,created_at,status").not("ug_order_id", "is", null).or("error_code.not.is.null,status.eq.completed").order("created_at", {
        ascending: false
      }).limit(1).maybeSingle();
      const { data: lastErr } = await admin.from("ug_mlbb_orders").select("error_code,error_message,created_at").not("error_code", "is", null).order("created_at", {
        ascending: false
      }).limit(1).maybeSingle();
      const accountCodes = [
        "SUBSCRIPTION_EXPIRED",
        "INSUFFICIENT_BALANCE",
        "UNAUTHORIZED",
        "INVALID_CREDENTIALS",
        "FORBIDDEN",
        "ACCOUNT_SUSPENDED"
      ];
      const bCode = String(b.body?.error?.code ?? "");
      let blocker = null;
      if (accountCodes.includes(bCode)) blocker = {
        code: bCode,
        message: b.body?.error?.message ?? bCode
      };
      else if (lastErr && accountCodes.includes(String(lastErr.error_code)) && !(last?.status === "completed" && last.created_at > lastErr.created_at)) blocker = {
        code: String(lastErr.error_code),
        message: lastErr.error_message ?? String(lastErr.error_code)
      };
      const orders_ok = !!p.body?.success && !!b.body?.success && !blocker;
      return json({
        success: true,
        products_ok: !!p.body?.success,
        auth_ok: !!b.body?.success,
        auth_error: b.body?.error ?? null,
        orders_ok,
        blocker,
        latency_ms: Date.now() - t
      });
    }
    if (action === "sync-products") {
      const r = await ug("/v1/products", {}, false, 2);
      if (!r.body?.success) return json({
        success: false,
        error: "Could not load products from UG"
      }, 502);
      const list = (r.body.products ?? []).filter((p)=>!p.game || p.game === "MLBB");
      const now = new Date().toISOString();
      const rows = list.map((p)=>({
          product_id: String(p.product_id),
          name: String(p.name),
          diamonds: Number(p.diamonds) || 0,
          cost_price: Number(p.price) || 0,
          currency: p.currency ?? "NPR",
          provider_status: p.status ?? "active",
          last_seen_at: now,
          updated_at: now
        }));
      const { error } = await admin.from("ug_products").upsert(rows, {
        onConflict: "product_id"
      });
      if (error) throw error;
      const ids = rows.map((r)=>r.product_id);
      if (ids.length) await admin.from("ug_products").update({
        provider_status: "inactive"
      }).not("product_id", "in", `(${ids.map((i)=>`"${i}"`).join(",")})`);
      await admin.from("ug_pricing_settings").update({
        products_synced_at: now
      }).eq("id", 1);
      const price_changes = await pushPricesToStore();
      return json({
        success: true,
        count: rows.length,
        price_changes
      });
    }
    if (action === "push-prices") {
      return json({ success: true, price_changes: await pushPricesToStore() });
    }
    if (action === "refresh-pending") {
      if (body.dry_run === true) return json({ success: true, dry_run: true, store_orders: await sweepProductOrders(true) });
      const { data } = await admin.from("ug_mlbb_orders").select("id").in("status", [
        "pending",
        "processing"
      ]).not("ug_order_id", "is", null).limit(20);
      for (const o of data ?? []) await refresh(o.id);
      const { data: waiting } = await admin.from("ug_mlbb_orders").select("*").eq("status", "awaiting_payment").limit(20);
      for (const o of waiting ?? []) await checkPayment(o, false);
      if (!(await isMlbbAutoEnabled(admin))) return json({ success: true, manual: true, checked: (data?.length ?? 0) + (waiting?.length ?? 0) });
      const { data: unsent } = await admin.from("ug_mlbb_orders").select("id").eq("status", "pending").eq("attempts", 0).not("paid_at", "is", null).limit(20);
      for (const o of unsent ?? []) await submit(o.id);

      const store_orders = await sweepProductOrders(body.dry_run === true);
      return json({
        success: true,
        checked: (data?.length ?? 0) + (waiting?.length ?? 0) + (unsent?.length ?? 0) + store_orders.sent.length + store_orders.rechecked.length,
        store_orders
      });
    }
    if (action === "retry") {
      if (!(await isMlbbAutoEnabled(admin))) return json({ success: true, manual: true, status: "pending" });
      // Re-send with the SAME idempotency key
      const { data: o } = await admin.from("ug_mlbb_orders").select("*").eq("id", String(body.id ?? "")).single();
      if (!o || ![
        "processing",
        "pending"
      ].includes(o.status)) return json({
        success: false,
        error: "Only pending/processing orders can be retried"
      }, 400);
      if (o.ug_order_id) return json({
        success: true,
        order: await refresh(o.id)
      });
      if (o.attempts === 0) {
        await submit(o.id);
        return json(await finalOrder(o.id));
      }
      await admin.from("ug_mlbb_orders").update({
        attempts: o.attempts + 1
      }).eq("id", o.id);
      const r = await ug("/v1/mlbb/topup", {
        method: "POST",
        headers: {
          "X-Idempotency-Key": o.idempotency_key
        },
        body: JSON.stringify({
          product_id: o.product_id,
          uid: o.uid,
          zone_id: o.zone_id,
          reseller_reference: o.reseller_reference,
          idempotency_key: o.idempotency_key
        })
      });
      if (r.body?.manual) return json({ success: true, manual: true, order: o });
      if (r.body?.success) await applyStatus(o.id, r.body.status ?? "processing", r.body);
      else if (r.body?.error?.code !== "CONNECTION_ERROR") await applyStatus(o.id, "failed", r.body);
      const { data } = await admin.from("ug_mlbb_orders").select("*").eq("id", o.id).single();
      return json({
        success: true,
        order: data
      });
    }
    return json({
      success: false,
      error: "Unknown action"
    }, 400);
  } catch (e) {
    console.error("ug-mlbb error", e);
    return json({
      success: false,
      error: "Server error"
    }, 500);
  }
});
