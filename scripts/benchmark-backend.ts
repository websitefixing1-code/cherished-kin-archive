// Benchmark safe, read-only backend endpoints. Run: bun scripts/benchmark-backend.ts [rounds]
// Uses CORS preflight + public get-vapid-key only; never creates orders or payments.
const BASE = "https://iwcqutzgtpbdowghalnl.supabase.co/functions/v1";
const targets = ["get-vapid-key", "ug-mlbb", "payment-status", "create-payment"];
const rounds = Number(process.argv[2] ?? 5);
for (const t of targets) {
  const ms: number[] = [];
  for (let i = 0; i < rounds; i++) {
    const s = performance.now();
    const r = await fetch(`${BASE}/${t}`, { method: "OPTIONS", headers: { Origin: "https://babagamingstore.com", "Access-Control-Request-Method": "POST" } });
    await r.arrayBuffer(); ms.push(Math.round(performance.now() - s));
  }
  ms.sort((a, b) => a - b);
  console.log(`${t.padEnd(16)} min ${ms[0]}ms  median ${ms[Math.floor(ms.length / 2)]}ms  max ${ms[ms.length - 1]}ms`);
}
