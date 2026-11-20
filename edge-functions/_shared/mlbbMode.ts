// Mobile Legends Auto/Manual delivery switch. Independent of payments and the UG API.
// Any read failure falls back to Automatic so an outage never silently stops deliveries.
export function resolveMlbbAuto(row: { auto_enabled?: unknown } | null | undefined, error?: unknown): boolean {
  if (error || !row) return true;
  return row.auto_enabled !== false;
}
// deno-lint-ignore no-explicit-any
export async function isMlbbAutoEnabled(admin: any): Promise<boolean> {
  try {
    const { data, error } = await admin.from("mlbb_fulfillment_mode").select("auto_enabled").eq("id", 1).maybeSingle();
    return resolveMlbbAuto(data, error);
  } catch {
    return true;
  }
}
