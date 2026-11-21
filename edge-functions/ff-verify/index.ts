const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 60000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 20;
}

async function hmacHex(secret: string, msg: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ ok: false, code: "bad_request", message: "Invalid request." }, 405);

  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "anon";
  if (limited(ip)) return json({ ok: false, code: "rate_limited", message: "Too many checks. Please wait a minute and try again." }, 429);

  let playerId = "";
  try { playerId = String((await req.json())?.player_id ?? "").trim(); } catch { /* ignore */ }
  if (!/^\d{6,15}$/.test(playerId)) {
    return json({ ok: false, code: "invalid", message: "Player ID must be 6 to 15 digits." });
  }

  const apiKey = Deno.env.get("apikey of ff") || Deno.env.get("FF_VERIFY_API_KEY");
  const secret = Deno.env.get("secret key of ff") || Deno.env.get("FF_VERIFY_SECRET");
  if (!apiKey || !secret) {
    console.error("ff-verify: keys missing");
    return json({ ok: false, code: "unavailable", message: "We couldn't check your Player ID right now. Please try again in a moment." });
  }

  const params: Record<string, string> = { api_key: apiKey, player_id: playerId };
  const qs = new URLSearchParams(Object.keys(params).sort().map((k) => [k, params[k]])).toString();
  const sign = await hmacHex(secret, qs);
  const url = `https://ez2topup.com/api/v1/verify/freefire.php?${qs}&sign=${sign}`;

  let res: Response;
  try {
    res = await fetch(url, { headers: { "X-API-Key": apiKey, "X-Signature": sign, Accept: "application/json" }, signal: AbortSignal.timeout(10000) });
  } catch (e) {
    console.error("ff-verify: network/timeout", String(e));
    return json({ ok: false, code: "unavailable", message: "We couldn't check your Player ID right now. Please try again in a moment." });
  }
  const text = await res.text();
  let body: any = null;
  try { body = JSON.parse(text); } catch { /* ignore */ }
  if (!body) {
    console.error("ff-verify: bad response", res.status, text.slice(0, 300));
    return json({ ok: false, code: "unavailable", message: "We couldn't check your Player ID right now. Please try again in a moment." });
  }
  if (body.success === true && body.data?.username) {
    return json({ ok: true, name: String(body.data.username).trim(), region: body.data.region ? String(body.data.region) : null });
  }
  console.warn("ff-verify: provider said no", res.status, text.slice(0, 300));
  const err = String(body.error || body.message || "").toLowerCase();
  if (res.status >= 500 || /key|sign|auth|balance|subscri|limit/.test(err)) {
    return json({ ok: false, code: "unavailable", message: "We couldn't check your Player ID right now. Please try again in a moment." });
  }
  return json({ ok: false, code: "not_found", message: "We couldn't find a Free Fire account with this Player ID. Please check it and try again." });
});
