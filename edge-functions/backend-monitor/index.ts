// Backend monitor: measures reachability/latency of every backend function with a
// CORS preflight (OPTIONS) request, which never runs business logic, and stores results.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-key" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const TARGETS = ["create-payment", "payment-callback", "payment-status", "payment-healer", "payment-health", "ug-mlbb",
  "ff-verify", "get-vapid-key", "send-push-notification", "submit-credit-request", "database-cleanup"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const URL_ = Deno.env.get("SUPABASE_URL")!;
  const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin = createClient(URL_, SR);
  const key = req.headers.get("x-internal-key");
  const internal = [SR, Deno.env.get("PAYMENT_INTERNAL_KEY"), Deno.env.get("UG_INTERNAL_KEY")].filter(Boolean);
  let allowed = Boolean(key && internal.includes(key));
  if (!allowed) {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const { data } = token ? await admin.auth.getUser(token) : { data: { user: null } };
    if (data?.user) for (const role of ["admin", "super_admin"]) {
      const { data: has } = await admin.rpc("has_role", { _user_id: data.user.id, _role: role });
      if (has) { allowed = true; break; }
    }
  }
  if (!allowed) return json({ error: "Admins only" }, 403);

  const run_id = crypto.randomUUID();
  const dbStart = Date.now();
  const { error: dbErr } = await admin.from("backend_metrics").select("id", { head: true, count: "exact" }).limit(1);
  const rows = [{ run_id, target: "database", ok: !dbErr, status: dbErr ? 500 : 200, duration_ms: Date.now() - dbStart, error: dbErr?.message ?? null }];
  rows.push(...await Promise.all(TARGETS.map(async (target) => {
    const t = Date.now();
    try {
      const r = await fetch(`${URL_}/functions/v1/${target}`, { method: "OPTIONS", signal: AbortSignal.timeout(10000), headers: { Origin: "https://babagamingstore.com", "Access-Control-Request-Method": "POST" } });
      await r.body?.cancel();
      return { run_id, target, ok: r.status < 500, status: r.status, duration_ms: Date.now() - t, error: r.status < 500 ? null : `HTTP ${r.status}` };
    } catch (e) {
      return { run_id, target, ok: false, status: 0, duration_ms: Date.now() - t, error: (e as Error).message.slice(0, 200) };
    }
  })));
  await admin.from("backend_metrics").insert(rows);
  const failed = rows.filter((r) => !r.ok);
  if (failed.length) await admin.from("backend_errors").insert(failed.map((r) => ({ source: "monitor", reason: `${r.target} unreachable`, message: r.error, details: { status: r.status, run_id } })));
  return json({ success: true, run_id, checked: rows.length, failed: failed.length, rows });
});
