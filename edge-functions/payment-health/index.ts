// Payment health checks: gateway (Ez2Topup), UG, Wallet Pay dry runs and per-pack checks.
// Called hourly by pg_cron (x-internal-key) or by admins from the Payment Tests page.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { resolveUgProducts } from "../ug-mlbb/fulfillment.ts";
import { explainUgHealth, reasonForMessage, REASON_TEXT, type HealthReason } from "./rules.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-key" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const GAMES = ["freefire", "mobile_legends"];

interface Row {
  method: string; check_name: string; ok: boolean; product_category?: string | null; package_name?: string | null;
  error_message?: string | null; reason?: HealthReason | null; details?: unknown; duration_ms?: number;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const URL_ = Deno.env.get("SUPABASE_URL")!;
  const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin = createClient(URL_, SR);
  const body = await req.json().catch(() => ({})) as Record<string, unknown>;

  // Auth: internal key (scheduler) or an admin user.
  const internalKey = Deno.env.get("PAYMENT_INTERNAL_KEY");
  let allowed = req.headers.get("x-internal-key") === SR || Boolean(internalKey && req.headers.get("x-internal-key") === internalKey);
  if (!allowed) {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const { data } = token ? await admin.auth.getUser(token) : { data: { user: null } };
    if (data?.user) {
      for (const role of ["admin", "super_admin", "developer"]) {
        const { data: has } = await admin.rpc("has_role", { _user_id: data.user.id, _role: role });
        if (has) { allowed = true; break; }
      }
    }
  }
  if (!allowed) return json({ error: "Admins only" }, 403);

  const owner = crypto.randomUUID();
  const { data: claimed, error: lockError } = await admin.rpc("claim_payment_recovery", { p_name: "payment-recovery", p_owner: owner });
  if (lockError) return json({ success: false, error: "Recovery lock unavailable" }, 503);
  if (!claimed) return json({ success: true, skipped: true });

  const action = String(body.action ?? "all");
  const source = body.source === "scheduled" ? "scheduled" : "manual";
  const run_id = crypto.randomUUID();
  const rows: Row[] = [];
  let nextOffset: number | null = null;
  const timed = async <T,>(f: () => Promise<T>) => { const t = Date.now(); const r = await f(); return { r, ms: Date.now() - t }; };
  const fn = (name: string, payload: unknown) =>
    fetch(`${URL_}/functions/v1/${name}`, {
      method: "POST", signal: AbortSignal.timeout(60000),
      headers: { "Content-Type": "application/json", apikey: SR, Authorization: `Bearer ${SR}`, "x-internal-key": SR },
      body: JSON.stringify(payload),
    }).then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }))
      .catch((e) => ({ status: 0, body: { error: (e as Error).message } }));

  const qrTest = async (amount: number, game: string | null, pkg: string | null, check: string) => {
    const { r, ms } = await timed(() => fn("create-payment", { amount, purpose: "topup", product_id: game, product_name: pkg, health_check: true }));
    // deno-lint-ignore no-explicit-any
    const b: any = r.body;
    const ok = r.status === 200 && !!b?.qr_payload;
    const msg = ok ? null : String(b?.code ?? "") + " " + String(b?.error ?? `HTTP ${r.status}`);
    rows.push({ method: "qr_pay", check_name: check, ok, product_category: game, package_name: pkg, duration_ms: ms,
      error_message: msg, reason: ok ? null : reasonForMessage(b?.code ?? msg), details: { order_id: b?.order_id, amount, http_status: r.status } });
  };

  const prices = async () => {
    const { data, error } = await admin.from("game_product_prices").select("game,package_name,price,is_active,package_id").in("game", GAMES).eq("is_active", true).order("display_order");
    if (error) throw error;
    return data ?? [];
  };

  try {
    if (action === "gateway" || action === "all") await qrTest(1, null, null, "Ez2Topup Rs 1 test QR");

    if (action === "ug" || action === "all") {
      const { r, ms } = await timed(() => fn("ug-mlbb", { action: "health" }));
      const e = explainUgHealth(r.status === 200 ? r.body : null);
      rows.push({ method: "ug", check_name: "UG connection, balance and products", ok: e.ok, reason: e.reason, error_message: e.message, details: r.body, duration_ms: ms });
    }

    if (action === "wallet" || action === "packages" || action === "all") {
      const allPacks = await prices();
      const selectedPacks = allPacks.filter(p => (typeof body.package_name !== "string" || p.package_name === body.package_name) && (typeof body.game !== "string" || p.game === body.game));
      const offset = Math.max(0, Math.floor(Number(body.offset) || 0));
      const packs = body.qr_per_pack === true ? selectedPacks.slice(offset, offset + 3) : selectedPacks;
      if (body.qr_per_pack === true && offset + 3 < selectedPacks.length) nextOffset = offset + 3;
      const onlyPkg = typeof body.package_name === "string" ? body.package_name : null;
      const { data: ug, error: ugError } = await admin.from("ug_products").select("product_id,enabled,provider_status");
      if (ugError) throw ugError;
      const ugIds = new Map((ug ?? []).map((u) => [String(u.product_id).toUpperCase(), u]));
      for (const p of packs) {
        if (onlyPkg && p.package_name !== onlyPkg) continue;
        if (typeof body.game === "string" && p.game !== body.game) continue;
        const price = Number(p.price);
        // Pack setup
        if (action !== "wallet") {
          let reason: HealthReason | null = null;
          let note: string | null = null;
          if (!p.is_active) reason = "pack_inactive";
          else if (!(price > 0)) reason = "price_missing";
          else if (p.game === "mobile_legends") {
            const res = resolveUgProducts(p.package_name, null, null);
            if (res.kind === "manual") note = REASON_TEXT.manual_pack;
            else {
              const missing = [...new Set(res.items)].filter((id) => { const product = ugIds.get(id.toUpperCase()); return !product || !product.enabled || product.provider_status !== "active"; });
              if (missing.length) { reason = "ug_product_missing"; note = "Missing at UG: " + missing.join(", "); }
              else note = "UG: " + res.items.join(" + ");
            }
          } else note = "Delivered by your team (no automatic provider)";
          rows.push({ method: "pack", check_name: "Pack setup", ok: !reason, product_category: p.game, package_name: p.package_name, reason, error_message: reason ? (note ?? REASON_TEXT[reason]) : null, details: { price, note } });
        }
        // Wallet Pay dry run (rolled back; no money moves)
        if (action === "wallet" || action === "all" || body.include_wallet === true) {
          const { r, ms } = await timed(async () => await admin.rpc("dry_run_wallet_order", { p_game: p.game, p_package_name: p.package_name }));
          // deno-lint-ignore no-explicit-any
          const d: any = r.data;
          const ok = !r.error && d?.ok === true;
          rows.push({ method: "wallet_pay", check_name: "Wallet Pay test order (undone)", ok, product_category: p.game, package_name: p.package_name, duration_ms: ms,
            reason: ok ? null : "wallet_order_failed", error_message: ok ? null : String(r.error?.message ?? d?.error ?? JSON.stringify(d)), details: d });
        }
        // Per-pack QR (manual runs only — each QR is a real gateway request)
        if (body.qr_per_pack === true && p.is_active && price > 0) await qrTest(price, p.game, p.package_name, "QR Pay test QR for this pack");
      }
    }

    // Paid Free Fire orders waiting longer than 15 minutes.
    if (action === "all") {
      const { count, error } = await admin.from("product_orders").select("id", { count: "exact", head: true })
        .eq("product_category", "freefire").eq("status", "pending").lt("created_at", new Date(Date.now() - 15 * 60000).toISOString());
      if (error) throw error;
      rows.push({ method: "orders", check_name: "Free Fire orders waiting over 15 min", ok: (count ?? 0) === 0, product_category: "freefire",
        error_message: count ? `${count} paid Free Fire order(s) waiting for delivery` : null, details: { count } });
    }

    if (rows.length) { const { error } = await admin.from("payment_health_checks").insert(rows.map((r) => ({ ...r, run_id, source }))); if (error) throw error; }
    const failed = rows.filter((r) => !r.ok).length;
    return json({ success: true, run_id, total: rows.length, failed, results: rows, next_offset: nextOffset });
  } catch (e) {
    const msg = (e as Error)?.message ?? String(e);
    await admin.from("payment_health_checks").insert({ run_id, source, method: "monitor", check_name: "Health check run", ok: false, error_message: msg, reason: "unknown" });
    return json({ success: false, error: msg }, 500);
  } finally {
    await admin.rpc("release_payment_recovery", { p_name: "payment-recovery", p_owner: owner });
  }
});
