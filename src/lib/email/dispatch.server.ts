import { EMAIL_DATABASE_URL, EMAIL_DATABASE_ANON_KEY } from "./config";
import { createRawEmail, emailFailureDecision } from "./rules";
import { renderEmail } from "./templates";
import type { EmailQueueRow } from "./types";

export type EmailCredentials = { gateway: string; gmail: string; worker: string };
const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";

export async function workerRpc(credentials: EmailCredentials, action: string, payload: Record<string, unknown> = {}) {
  const response = await fetch(`${EMAIL_DATABASE_URL}/rest/v1/rpc/email_worker`, {
    method: "POST", headers: { apikey: EMAIL_DATABASE_ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ _secret: credentials.worker, _action: action, _payload: payload }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) { const detail = await response.text(); console.error("Email database error", response.status, detail); throw new Error("Email records are unavailable. Please try again."); }
  return response.json();
}

export async function gmailProfile(credentials: EmailCredentials) {
  const response = await fetch(`${GATEWAY_URL}/users/me/profile`, {
    headers: { Authorization: `Bearer ${credentials.gateway}`, "X-Connection-Api-Key": credentials.gmail },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) { const detail = await response.text(); console.error("Gmail profile error", response.status, detail); return { connected: false, sender: null, message: `Gmail connection check failed (${response.status}). Check the connection in Lovable.` }; }
  const data = await response.json() as { emailAddress?: string };
  return { connected: true, sender: data.emailAddress ?? null, message: "Gmail connection verified" };
}

export async function dispatchEmails(credentials: EmailCredentials, id?: string) {
  if (!credentials.gateway || !credentials.gmail || !credentials.worker) throw new Error("Email connection is not configured.");
  const owner = crypto.randomUUID();
  if (!id) await workerRpc(credentials, "collect");
  const messages = await workerRpc(credentials, "claim", { owner, limit: 5, ...(id ? { id } : {}) }) as EmailQueueRow[];
  let sent = 0;
  let failed = 0;
  for (const message of messages) {
    const prepared = await workerRpc(credentials, "prepare", { id: message.id, owner }) as { allowed: boolean };
    if (!prepared.allowed) continue;
    const template = renderEmail(message);
    const raw = createRawEmail(message.recipient_email, message.subject, template.text, template.html, message.id);
    let outcome: Record<string, unknown>;
    try {
      const response = await fetch(`${GATEWAY_URL}/users/me/messages/send`, {
        method: "POST", headers: { Authorization: `Bearer ${credentials.gateway}`, "X-Connection-Api-Key": credentials.gmail, "Content-Type": "application/json" },
        body: JSON.stringify({ raw }), signal: AbortSignal.timeout(20000),
      });
      if (response.ok) {
        const body = await response.json() as { id?: string };
        if (!body.id) throw new Error("Gmail accepted the request without a message identifier.");
        const profile = message.category === "test" ? await gmailProfile(credentials).catch(() => null) : null;
        outcome = { status: "sent", provider_id: body.id, http_status: response.status, sender: profile?.sender ?? null };
        sent++;
      } else {
        const detail = await response.text();
        console.error("Gmail sending failed", response.status, detail);
        const decision = emailFailureDecision(response.status, message.attempts, false, response.headers.get("retry-after"));
        outcome = { status: decision.status, delay_seconds: decision.delaySeconds, http_status: response.status, error: detail.slice(0,4000) };
        failed++;
      }
    } catch (error) {
      console.error("Gmail send outcome uncertain", error);
      outcome = { status: "uncertain", error: "Gmail may have received this request. Check the sender's Sent folder before sending again." };
      failed++;
    }
    // Never repeat a successful provider send if writing its log fails.
    await workerRpc(credentials, "finish", { id: message.id, owner, ...outcome });
  }
  await workerRpc(credentials, "heartbeat");
  return { sent, failed, checked: messages.length };
}