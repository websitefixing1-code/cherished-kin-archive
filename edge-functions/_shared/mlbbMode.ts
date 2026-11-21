// Mobile Legends Auto/Manual delivery switch. Independent of payments and the UG API.
// Manual is the safe default: only an explicit stored true enables automatic delivery.
export function resolveMlbbAuto(row: { auto_enabled?: unknown } | null | undefined, error?: unknown): boolean {
  if (error || !row) return false;
  return row.auto_enabled === true;
}
// deno-lint-ignore no-explicit-any
export async function isMlbbAutoEnabled(admin: any): Promise<boolean> {
  try {
    const { data, error } = await admin.from("mlbb_fulfillment_mode").select("auto_enabled").eq("id", 1).maybeSingle();
    return resolveMlbbAuto(data, error);
  } catch {
    return false;
  }
}

// Check the persisted mode immediately before any player/name API request.
// deno-lint-ignore no-explicit-any
export async function withMlbbPlayerChecks<T>(admin: any, disabled: () => T, check: () => Promise<T>): Promise<T> {
  if (!(await isMlbbAutoEnabled(admin))) return disabled();
  return check();
}

// Invalid customer IDs remain validation errors; service/account failures must not block checkout.
export function isMlbbCheckerUnavailable(status: number, code: string): boolean {
  return !["PLAYER_NOT_FOUND", "INVALID_UID", "INVALID_ZONE", "VERIFICATION_FAILED"].includes(code)
    || status === 401 || status === 403 || status === 429 || status >= 500;
}

// Only authoritative account-level refusals can be held as unsent, never ambiguous timeouts.
export function isMlbbAccountUnavailable(body: { success?: unknown; order_id?: unknown; error?: { code?: unknown } } | null): boolean {
  return body?.success !== true && !body?.order_id && [
    "SUBSCRIPTION_EXPIRED", "MISSING_CREDENTIALS", "INVALID_API_KEY", "INVALID_API_SECRET",
    "API_KEY_REVOKED", "RESELLER_INACTIVE", "UNAUTHORIZED", "INVALID_CREDENTIALS", "FORBIDDEN", "ACCOUNT_SUSPENDED",
  ].includes(String(body?.error?.code ?? ""));
}

// Persist the circuit breaker so subsequent delivery/check calls cannot trust stale frontend state.
// deno-lint-ignore no-explicit-any
export async function disableMlbbAuto(admin: any, reason: string): Promise<void> {
  try {
    const { data, error } = await admin.from("mlbb_fulfillment_mode")
      .update({ auto_enabled: false, updated_by: null, updated_at: new Date().toISOString() })
      .eq("id", 1).eq("auto_enabled", true).select("id");
    if (error) { console.error("[MLBB-MODE] Could not persist Manual fallback", error); return; }
    if (data?.length) {
      const { error: auditError } = await admin.from("activity_logs").insert({
        activity_type: "mlbb_mode", action: "Automatic disabled", actor_role: "system",
        description: "Name-check service unavailable; orders held for manual completion.",
        target_type: "mlbb_fulfillment_mode", target_id: "1", metadata: { reason },
      });
      if (auditError) console.error("[MLBB-MODE] Audit failed", auditError);
    }
  } catch (error) { console.error("[MLBB-MODE] Manual fallback failed", error); }
}
