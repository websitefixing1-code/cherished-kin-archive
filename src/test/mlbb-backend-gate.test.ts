import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { transpileModule, ScriptTarget } from "typescript";
import { disableMlbbAuto, isMlbbAccountUnavailable, isMlbbAutoEnabled, isMlbbCheckerUnavailable, withMlbbPlayerChecks } from "../lib/mlbbMode";

// Exercise the real deployed handler with a fake database/provider; never spend customer money.
function backend(initialMode = false) {
  let enabled = initialMode;
  let handler: ((request: Request) => Promise<Response>) | undefined;
  const provider = vi.fn(async () => new Response(JSON.stringify({ success: false, error: { code: "SUBSCRIPTION_EXPIRED" } }), { status: 403 }));
  const audit = vi.fn(async () => ({ error: null }));
  const db = {
    auth: { getUser: async () => ({ data: { user: null } }) },
    rpc: vi.fn(async () => ({ data: null })),
    from: (table: string) => {
      let patch: Record<string, unknown> | undefined;
      const query = {
        select: () => query,
        eq: () => query,
        maybeSingle: async () => ({ data: table === "mlbb_fulfillment_mode" ? { auto_enabled: enabled } : {
          id: "test-order", user_id: "test-user", product_category: "mobile_legends", status: "pending", payment_method: "credit",
        }, error: null }),
        update: (next: Record<string, unknown>) => { patch = next; return query; },
        insert: audit,
        then: (resolve: (value: unknown) => void) => {
          const changed = enabled;
          if (patch?.["auto_enabled"] === false) enabled = false;
          resolve({ data: changed ? [{ id: 1 }] : [], error: null });
        },
      };
      return query;
    },
  };
  const source = transpileModule(readFileSync("edge-functions/ug-mlbb/index.ts", "utf8").replace(/^import .*;\n/gm, ""), { compilerOptions: { target: ScriptTarget.ES2022 } }).outputText;
  new Function("createClient", "Deno", "fetch", "disableMlbbAuto", "isMlbbAccountUnavailable", "isMlbbAutoEnabled", "isMlbbCheckerUnavailable", "withMlbbPlayerChecks", source)(
    () => db, { env: { get: () => "test-key" }, serve: (fn: typeof handler) => { handler = fn; } }, provider,
    disableMlbbAuto, isMlbbAccountUnavailable, isMlbbAutoEnabled, isMlbbCheckerUnavailable, withMlbbPlayerChecks,
  );
  const call = async (action: string, extra: Record<string, unknown> = {}) => {
    if (!handler) throw new Error("Handler not registered");
    const response = await handler(new Request("https://example.test", {
      method: "POST", headers: { "Content-Type": "application/json", "x-internal-key": "test-key" },
      body: JSON.stringify({ action, ...extra }),
    }));
    return response.json();
  };
  return { call, provider, audit, db };
}

describe("Mobile Legends deployed backend boundaries", () => {
  it("OFF ignores frontend true for name/UID verification", async () => {
    const app = backend();
    expect(await app.call("player-info", { auto_enabled: true, uid: "123456", zone_id: "1234" })).toMatchObject({ manual: true, verified: false, player_name: null });
    expect(app.provider).not.toHaveBeenCalled();
  });
  it("OFF blocks internal-submit and retry bypasses without sending or claiming orders", async () => {
    const app = backend();
    await app.call("internal-submit", { product_order_id: "test-order", auto_enabled: true });
    expect(await app.call("retry", { id: "test-order", auto_enabled: true })).toMatchObject({ manual: true });
    expect(app.provider).not.toHaveBeenCalled();
    expect(app.db.rpc).not.toHaveBeenCalled();
  });
  it("expired name-check subscription persists OFF and allows unverified manual orders", async () => {
    const app = backend(true);
    expect(await app.call("player-info", { uid: "123456", zone_id: "1234" })).toMatchObject({ manual: true, verification_required: false });
    expect(await app.call("processing-mode")).toMatchObject({ auto_enabled: false, verification_required: false });
    await app.call("internal-submit", { product_order_id: "test-order", auto_enabled: true });
    expect(app.provider).toHaveBeenCalledTimes(1);
    expect(app.audit).toHaveBeenCalledTimes(1);
  });
});