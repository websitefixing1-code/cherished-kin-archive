export const RELEVANT_SECRET_NAMES = [
  "UG_API_KEY",
  "UG_API_SECRET",
  "EZ2TOPUP_API_TOKEN",
  "EZ2TOPUP_SECRET_KEY",
  "Public key of Nepal api",
  "Secret key",
  "Public key test of Nepal api",
  "Secret key test of Nepal api",
  "NEPAL_API_PUBLIC_KEY",
  "NEPAL_API_SECRET_KEY",
];

const WRITABLE_SECRET_NAMES = new Set<string>(RELEVANT_SECRET_NAMES);

export type SaveSecretPayload = { name: string; value: string };

export function validateSecretBatch(input: unknown):
  | { ok: true; payload: SaveSecretPayload[] }
  | { ok: false; error: string } {
  if (!Array.isArray(input) || input.length === 0) {
    return { ok: false, error: "No secrets provided" };
  }

  const seen = new Set<string>();
  const payload: SaveSecretPayload[] = [];

  for (const item of input) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Each secret must include an approved name and a non-empty value" };
    }

    const entry = item as Record<string, unknown>;
    if (typeof entry.name !== "string" || typeof entry.value !== "string" || !entry.value.trim()) {
      return { ok: false, error: "Each secret must include an approved name and a non-empty value" };
    }

    const name = entry.name.trim();
    if (!WRITABLE_SECRET_NAMES.has(name)) {
      return { ok: false, error: `Secret name is not allowed: ${name || "(empty)"}` };
    }
    if (seen.has(name)) {
      return { ok: false, error: `Duplicate secret name: ${name}` };
    }

    seen.add(name);
    payload.push({ name, value: entry.value.trim() });
  }

  return { ok: true, payload };
}