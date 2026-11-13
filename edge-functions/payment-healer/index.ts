// Self-healing payment layer: detect → diagnose → safe fix → verify → escalate.
// Runs every 2 minutes (pg_cron, x-internal-key) or on demand by an admin.
// Never marks a payment paid itself: QR reconciliation goes through payment-status,
// which only completes a payment the provider confirms. UG deliveries keep their atomic claim.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  classifyError, duplicateReferences, isAmountMismatch, isOrderBurst, needsReconcile, nextRetryDelayMin,
  ORDER_BURST_WINDOW_MS, QR_FAILURE_WINDOW_MS, RECONCILE_MAX_AGE_MS, RECURRING_THRESHOLD, shouldEscalate,
  shouldPauseQr, successRate, type ErrorClass,
} from "./rules.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-key" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const QR_PAUSED_MSG = "QR Pay is temporarily unavailable. Please use Wallet Pay.";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const URL_ = Deno.env.get("SUPABASE_URL")!;
  const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin = createClient(URL_, SR);
  const body = await req.json().catch(() => ({})) as Record<string, unknown>;

  const internalKey = Deno.env.get("PAYMENT_INTERNAL_KEY");
  let allowed = req.headers.get("x-internal-key") === SR || Boolean(internalKey && req.headers.get("x-internal-key") === internalKey);
  if (!allowed) {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const { data } = token ? await admin.auth.getUser(token) : { data: { user: null } };
    if (data?.user) for (const role of ["admin", "super_admin", "developer"]) {
      const { data: has } = await admin.rpc("has_role", { _user_id: data.user.id, _role: role });
      if (has) { allowed = true; break; }
    }
  }
  if (!allowed) return json({ error: "Admins only" }, 403);

  const owner = crypto.randomUUID();
  const { data: claimed, error: lockError } = await admin.rpc("claim_payment_recovery", { p_name: "payment-recovery", p_owner: owner });
  if (lockError) return json({ success: false, error: "Recovery lock unavailable" }, 503);
  if (!claimed) return json({ success: true, skipped: true });

  const now = Date.now();
  const iso = (t: number) => new Date(t).toISOString();
  const fn = (name: string, payload: unknown) =>
    fetch(`${URL_}/functions/v1/${name}`, {
      method: "POST", signal: AbortSignal.timeout(45000),
      headers: { "Content-Type": "application/json", apikey: SR, Authorization: `Bearer ${SR}`, "x-internal-key": SR },
      body: JSON.stringify(payload),
    }).then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }))
      .catch((e) => ({ status: 0, body: { error: (e as Error).message } as Record<string, unknown> }));

  const report: Record<string, unknown[]> = { reconciled: [], incidents: [], security: [], method_changes: [], verified: [] };

  // ---- incident bookkeeping ----
  interface Inc { kind: string; ref: string; method?: string; product_category?: string | null; package_name?: string | null; reason?: string | null; error_message?: string | null; errorClass?: ErrorClass }
  const open = async (i: Inc, action: string) => {
    const cls = i.errorClass ?? classifyError(i.reason ?? i.error_message);
    const { data: cur } = await admin.from("payment_incidents").select("*").eq("kind", i.kind).eq("ref", i.ref).in("status", ["open", "escalated"]).maybeSingle();
    const { count } = await admin.from("payment_incidents").select("id", { count: "exact", head: true })
      .eq("kind", i.kind).eq("reason", i.reason ?? "").gte("last_seen_at", iso(now - 3600_000));
    const attempts = (cur?.attempts ?? -1) + 1;
    const escalate = shouldEscalate({ errorClass: cls, attempts, occurrencesLastHour: (count ?? 0) + (cur ? 0 : 1) });
    const delay = nextRetryDelayMin(attempts);
    const row = {
      kind: i.kind, ref: i.ref, method: i.method ?? null, product_category: i.product_category ?? null, package_name: i.package_name ?? null,
      reason: i.reason ?? null, error_class: cls, error_message: i.error_message?.slice(0, 1000) ?? null, attempts,
      status: escalate ? "escalated" : "open", next_retry_at: delay != null && !escalate ? iso(now + delay * 60_000) : null,
      actions: [...(cur?.actions ?? []), { at: iso(now), action }].slice(-20), last_seen_at: iso(now),
    };
    if (cur) await admin.from("payment_incidents").update(row).eq("id", cur.id);
    else await admin.from("payment_incidents").insert(row);
    report.incidents.push({ kind: i.kind, ref: i.ref, status: row.status, attempts });
  };
  const heal = async (kind: string, ref: string, action: string, verified: boolean) => {
    const { data: cur } = await admin.from("payment_incidents").select("id,actions").eq("kind", kind).eq("ref", ref).in("status", ["open", "escalated"]).maybeSingle();
    if (!cur) return;
    await admin.from("payment_incidents").update({
      status: "healed", verified, resolved_at: iso(now), next_retry_at: null,
      actions: [...(cur.actions ?? []), { at: iso(now), action }].slice(-20),
    }).eq("id", cur.id);
    report.verified.push({ kind, ref, verified });
  };
  const due = async (kind: string, ref: string) => {
    const { data } = await admin.from("payment_incidents").select("status,next_retry_at").eq("kind", kind).eq("ref", ref).in("status", ["open", "escalated"]).maybeSingle();
    if (!data) return true;
    if (data.status === "escalated") return false;
    return !data.next_retry_at || new Date(data.next_retry_at).getTime() <= now;
  };

  try {
    // 1) Transaction recovery: reconcile stuck QR payments with the provider (payment-status only completes on provider SUCCESS).
    const { data: stuck, error: stuckError } = await admin.from("payments").select("order_id,payment_status,created_at,product_id,product_name,amount")
      .or("payment_status.in.(PENDING,SCANNED),and(payment_status.eq.FAILED,failure_reason.in.(expired,gateway_timeout,unknown))").gte("created_at", iso(now - RECONCILE_MAX_AGE_MS)).order("last_checked_at", { nullsFirst: true }).limit(5);
    if (stuckError) throw stuckError;
    for (const p of stuck ?? []) {
      if (!needsReconcile(p.payment_status === "FAILED" ? "PENDING" : p.payment_status, p.created_at, now)) continue;
      if (!(await due("qr_stuck", p.order_id))) continue;
      const r = await fn("payment-status", { order_id: p.order_id });
      const st = String(r.body?.status ?? "");
      report.reconciled.push({ order: p.order_id, before: p.payment_status, after: st || `HTTP ${r.status}` });
      if (r.status === 200 && st === "SUCCESS") await heal("qr_stuck", p.order_id, "provider confirmed payment", true);
      else if (r.status === 200 && st === "FAILED") await heal("qr_stuck", p.order_id, "payment closed; no delivery released", true);
      else if (r.body?.provider_unreachable || r.status >= 500 || r.status === 0) {
        await open({ kind: "qr_stuck", ref: p.order_id, method: "qr_pay", product_category: p.product_id, package_name: p.product_name,
          reason: "gateway_timeout", errorClass: "temporary", error_message: "Payment provider unreachable while checking status" }, "status check failed; will retry");
      }
    }

    // 2) Wallet / UG deliveries the safe rules could not finish → escalate (never resent automatically).
    const { data: review } = await admin.from("product_orders").select("id,order_number,package_name,payment_method,metadata,updated_at")
      .eq("product_category", "mobile_legends").eq("status", "processing").gte("updated_at", iso(now - 7 * 86400_000)).limit(50);
    for (const o of review ?? []) {
      const m = o.metadata ?? {};
      const stale = now - new Date(o.updated_at).getTime() > 30 * 60_000;
      if (m.ug_review || stale) await open({ kind: "ug_delivery", ref: o.order_number, method: o.payment_method === "direct" ? "qr_pay" : "wallet_pay",
        product_category: "mobile_legends", package_name: o.package_name, reason: m.ug_review ? "needs_review" : "ug_processing_stuck",
        errorClass: m.ug_review ? "permanent" : "temporary", error_message: m.ug_review_reason ?? m.review_reason ?? "UG has not confirmed delivery" }, m.ug_review ? "needs team decision" : "still waiting for UG confirmation");
    }
    // Deliveries that later completed heal their incidents.
    const { data: openUg } = await admin.from("payment_incidents").select("ref").eq("kind", "ug_delivery").in("status", ["open", "escalated"]).limit(50);
    if (openUg?.length) {
      const { data: done } = await admin.from("product_orders").select("order_number,status").in("order_number", openUg.map((x) => x.ref)).in("status", ["completed", "canceled"]);
      for (const d of done ?? []) await heal("ug_delivery", d.order_number, `order ${d.status}`, d.status === "completed");
    }

    // 3) Fallback: pause QR Pay on repeated failures, re-enable only after a verified Rs 1 test QR.
    const since = iso(now - QR_FAILURE_WINDOW_MS);
    const [{ data: fails }, { data: oks }, { data: qrState }] = await Promise.all([
      admin.from("payment_health_checks").select("checked_at,reason,source").eq("method", "qr_pay").eq("ok", false).gte("checked_at", since),
      admin.from("payments").select("updated_at").gte("updated_at", since).not("qr_payload", "is", null),
      admin.from("payment_method_status").select("*").eq("method", "qr_pay").maybeSingle(),
    ]);
    const attempts = [
      ...(fails ?? []).map((f) => ({ ok: false, at: f.checked_at, reason: f.reason })),
      ...(oks ?? []).map((p) => ({ ok: true, at: p.updated_at })),
    ];
    const verdict = shouldPauseQr(attempts, now);
    if (qrState?.enabled && verdict.pause) {
      await admin.from("payment_method_status").update({ enabled: false, reason: verdict.reason, message: QR_PAUSED_MSG, changed_at: iso(now) }).eq("method", "qr_pay");
      await open({ kind: "qr_paused", ref: "qr_pay", method: "qr_pay", reason: verdict.reason, errorClass: "permanent",
        error_message: verdict.reason === "merchant_balance_low" ? "Ez2Topup fee balance is empty" : "QR Pay failed 3+ times in 10 minutes" }, "QR Pay paused; customers sent to Wallet Pay");
      report.method_changes.push({ qr_pay: "paused", reason: verdict.reason });
    } else if (qrState && !qrState.enabled && qrState.reason !== "manual" && now - new Date(qrState.changed_at).getTime() >= 4 * 60_000) {
      // Recovery verification: a real Rs 1 test QR must succeed before customers see QR Pay again.
      const t = await fn("create-payment", { amount: 1, purpose: "topup", health_check: true });
      const ok = t.status === 200 && !!t.body?.qr_payload;
      await admin.from("payment_health_checks").insert({ run_id: crypto.randomUUID(), source: "scheduled", method: "qr_pay", check_name: "self_heal_verify", ok,
        error_message: ok ? null : String(t.body?.error ?? `HTTP ${t.status}`), reason: ok ? null : String(t.body?.code ?? "unknown"), details: { http_status: t.status } });
      if (ok) {
        await admin.from("payment_method_status").update({ enabled: true, reason: null, message: null, changed_at: iso(now) }).eq("method", "qr_pay");
        await heal("qr_paused", "qr_pay", "QR issuance verified; QR Pay re-enabled (no test payment made)", true);
        report.method_changes.push({ qr_pay: "re-enabled" });
      } else {
        await admin.from("payment_method_status").update({ changed_at: iso(now) }).eq("method", "qr_pay");
        await open({ kind: "qr_paused", ref: "qr_pay", method: "qr_pay", reason: String(t.body?.code ?? "unknown"), errorClass: "permanent", error_message: String(t.body?.error ?? "Test QR failed") }, "verification test QR failed; still paused");
      }
    }

    // 4) Security monitoring.
    const flag = async (f: string, ref: string, user_id: string | null, details: unknown, hold: boolean) => {
      const { data: ins } = await admin.from("security_flags").upsert({ flag: f, ref, user_id, details, held: hold }, { onConflict: "flag,ref", ignoreDuplicates: true }).select("id");
      if (ins?.length) {
        report.security.push({ flag: f, ref });
        await open({ kind: "security", ref: `${f}:${ref}`, reason: f, errorClass: "permanent", error_message: JSON.stringify(details).slice(0, 500) }, hold ? "order held for review" : "flagged for review");
      }
    };
    const { data: direct } = await admin.from("product_orders").select("id,order_number,user_id,price,status,metadata,payment_method")
      .eq("payment_method", "direct").gte("created_at", iso(now - 86400_000)).limit(200);
    if (direct?.length) {
      const { data: pays } = await admin.from("payments").select("order_id,amount,payment_status").in("order_id", direct.map((d) => d.order_number));
      const byId = new Map((pays ?? []).map((p) => [p.order_id, p]));
      for (const o of direct) {
        const p = byId.get(o.order_number);
        if (!p || p.payment_status !== "SUCCESS" || !isAmountMismatch(Number(p.amount), Number(o.price))) continue;
        const hold = o.status === "pending";
        if (hold) await admin.from("product_orders").update({ metadata: { ...(o.metadata ?? {}), manual_delivery: true, manual_reason: "Security hold: paid amount lower than price" } }).eq("id", o.id).eq("status", "pending");
        await flag("amount_mismatch", o.order_number, o.user_id, { paid: Number(p.amount), price: Number(o.price) }, hold);
      }
    }
    const { data: recent } = await admin.from("product_orders").select("user_id,created_at").gte("created_at", iso(now - ORDER_BURST_WINDOW_MS)).limit(500);
    const byUser = new Map<string, string[]>();
    for (const r of recent ?? []) if (r.user_id) byUser.set(r.user_id, [...(byUser.get(r.user_id) ?? []), r.created_at]);
    for (const [u, times] of byUser) if (isOrderBurst(times, now)) await flag("order_burst", `${u}:${iso(now).slice(0, 15)}`, u, { orders_in_10_min: times.length }, false);
    const { data: refs } = await admin.from("payments").select("provider_reference").eq("payment_status", "SUCCESS").not("provider_reference", "is", null).gte("created_at", iso(now - 7 * 86400_000)).limit(2000);
    for (const ref of duplicateReferences((refs ?? []).map((r) => r.provider_reference))) await flag("duplicate_reference", ref, null, { provider_reference: ref }, false);

    // 5) Health snapshot: success rate per method over the last hour.
    const hour = iso(now - 3600_000);
    const [{ data: qrH }, { data: walH }] = await Promise.all([
      admin.from("payments").select("payment_status").gte("created_at", hour).lt("created_at", iso(now - 15 * 60_000)),
      admin.from("product_orders").select("status").eq("payment_method", "credit").gte("created_at", hour),
    ]);
    const qrPaid = (qrH ?? []).filter((p) => p.payment_status === "SUCCESS").length;
    const walOk = (walH ?? []).filter((o) => o.status !== "canceled").length;
    const snapshot = { qr_success_rate: successRate(qrPaid, qrH?.length ?? 0), qr_total: qrH?.length ?? 0, wallet_success_rate: successRate(walOk, walH?.length ?? 0), wallet_total: walH?.length ?? 0, recurring_threshold: RECURRING_THRESHOLD };
    await admin.from("payment_health_checks").insert({ run_id: crypto.randomUUID(), source: body.action === "heal" && req.headers.get("x-internal-key") ? "scheduled" : "manual", method: "self_heal", check_name: "healer_run", ok: true, details: { ...snapshot, report } });

    return json({ success: true, snapshot, ...report });
  } catch (e) {
    const msg = (e as Error)?.message ?? String(e);
    console.error("payment-healer error", msg);
    await admin.from("payment_health_checks").insert({ run_id: crypto.randomUUID(), source: "scheduled", method: "self_heal", check_name: "healer_run", ok: false, error_message: msg.slice(0, 1000), reason: "unknown" });
    return json({ success: false, error: "Healer error" }, 500);
  } finally {
    await admin.rpc("release_payment_recovery", { p_name: "payment-recovery", p_owner: owner });
  }
});
