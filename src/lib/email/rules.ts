import { DEFAULT_EMAIL_PREFERENCES, type CustomerEmailCategory, type EmailPreferences } from "./types";

export function normalizeEmailPreferences(value: unknown): EmailPreferences {
  const row = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return Object.fromEntries(Object.keys(DEFAULT_EMAIL_PREFERENCES).map(key => [key, row[key] === true])) as EmailPreferences;
}

export function mayEmailCustomer(
  preferences: unknown, category: CustomerEmailCategory,
  legacy: Record<string, unknown> = {}, verified = true,
): boolean {
  const consent = normalizeEmailPreferences(preferences);
  if (!verified || !consent.enabled || legacy['email'] === false) return false;
  return consent[category] === true;
}

export function emailFailureDecision(status: number | null, attempt: number, uncertain = false, retryAfter?: string | null) {
  if (uncertain || status === null) return { status: "uncertain" as const, delaySeconds: 0 };
  const transient = status === 429 || status >= 500;
  if (transient && attempt < 5) {
    const seconds = retryAfter ? Number(retryAfter) : NaN;
    const dateDelay = retryAfter ? (Date.parse(retryAfter) - Date.now()) / 1000 : NaN;
    const hint = Number.isFinite(seconds) ? seconds : Number.isFinite(dateDelay) ? dateDelay : 0;
    return { status: "queued" as const, delaySeconds: Math.min(86400, Math.max(60 * 2 ** Math.max(0, attempt - 1), hint)) };
  }
  return { status: "failed" as const, delaySeconds: 0 };
}

export function pendingReminderEligible(status: string, createdAt: string, now: number, afterHours: number, lastSentAt: string | null, intervalHours: number) {
  return status === "pending" && now - Date.parse(createdAt) >= afterHours * 3600000 &&
    (!lastSentAt || now - Date.parse(lastSentAt) >= intervalHours * 3600000);
}

export function escapeEmailHtml(value: unknown): string {
  return String(value ?? "Not provided").replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
}

export function safeHeader(value: string): string {
  if (/[\r\n\x00]/.test(value)) throw new Error("Invalid email header");
  return value;
}

export function utf8Base64(value: string): string {
  return btoa(Array.from(new TextEncoder().encode(value), byte => String.fromCharCode(byte)).join(""));
}

export function createRawEmail(to: string, subject: string, text: string, html: string, messageId: string): string {
  safeHeader(to); safeHeader(subject); safeHeader(messageId);
  const boundary = `baba_${messageId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const encodedSubject = /^[\x20-\x7E]*$/.test(subject) ? subject : `=?UTF-8?B?${utf8Base64(subject)}?=`;
  return utf8Base64([
    `To: ${to}`, `Subject: ${encodedSubject}`, `Message-ID: <${messageId}@babagamingstore.com>`,
    "MIME-Version: 1.0", `Content-Type: multipart/alternative; boundary="${boundary}"`, "",
    `--${boundary}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", utf8Base64(text),
    `--${boundary}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", utf8Base64(html),
    `--${boundary}--`, "",
  ].join("\r\n")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}