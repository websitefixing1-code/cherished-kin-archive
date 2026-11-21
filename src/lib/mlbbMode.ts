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
