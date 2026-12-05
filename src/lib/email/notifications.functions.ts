import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { EMAIL_DATABASE_URL, EMAIL_DATABASE_ANON_KEY } from "./config";
import type { EmailAdminData, EmailSettings, EmailRecipient, EmailQueueRow, EmailAttempt } from "./types";

const commandSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("settings"), payload: z.object({ enabled: z.boolean(), enabled_types: z.array(z.enum(["new_order","pending_order","payment_failed","email_failed","system_alert"])).max(5), reminder_after_hours: z.number().int().min(1).max(168), reminder_interval_hours: z.number().int().min(1).max(168) }) }),
  z.object({ action: z.literal("test"), payload: z.object({ recipient_id: z.string().uuid() }) }),
  z.object({ action: z.literal("retry"), payload: z.object({ id: z.string().uuid() }) }),
  z.object({ action: z.literal("review"), payload: z.object({ id: z.string().uuid() }) }),
]);

async function verifiedAdmin() {
  const authorization = getRequestHeader("authorization");
  if (!authorization?.startsWith("Bearer ")) throw new Error("Please sign in as an administrator.");
  const client = createClient(EMAIL_DATABASE_URL, EMAIL_DATABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: authorization } } });
  const { data, error } = await client.auth.getUser(authorization.slice(7));
  if (error || !data.user) throw new Error("Please sign in again.");
  const role = await client.rpc("is_admin");
  if (role.error || role.data !== true) throw new Error("Administrator access required.");
  return client;
}

export const getEmailAdminData = createServerFn({ method: "GET" }).handler(async (): Promise<EmailAdminData> => {
  const client = await verifiedAdmin();
  const results = await Promise.all([
    client.from("email_settings").select("*").eq("id",1).single(),
    client.from("email_recipients").select("*").order("created_at").limit(100),
    client.from("email_outbox").select("*").order("created_at", { ascending: false }).limit(100),
    client.from("email_notification_logs").select("*").order("created_at", { ascending: false }).limit(200),
  ]);
  if (results.some(result => result.error)) throw new Error("Email settings are unavailable. Please try again.");
  return { settings: results[0]?.data as EmailSettings, recipients: results[1]?.data as EmailRecipient[], messages: results[2]?.data as EmailQueueRow[], attempts: results[3]?.data as EmailAttempt[] };
});

export const checkEmailConnection = createServerFn({ method: "POST" }).handler(async () => {
  await verifiedAdmin();
  const { gmailProfile } = await import("./dispatch.server");
  return gmailProfile({ gateway: process.env['LOVABLE_API_KEY'] ?? "", gmail: process.env['GOOGLE_MAIL_API_KEY'] ?? "", worker: process.env['EMAIL_WORKER_SECRET'] ?? "" });
});

export const emailAdminCommand = createServerFn({ method: "POST" }).inputValidator((input: unknown) => commandSchema.parse(input)).handler(async ({ data }) => {
  const client = await verifiedAdmin();
  const result = await client.rpc("email_admin_command", { _action: data.action, _payload: data.payload });
  if (result.error) throw new Error(result.error.message);
  if (data.action === "test") {
    const id = (result.data as { id?: string }).id;
    if (!id) throw new Error("The test email could not be queued.");
    const { dispatchEmails } = await import("./dispatch.server");
    return dispatchEmails({ gateway: process.env['LOVABLE_API_KEY'] ?? "", gmail: process.env['GOOGLE_MAIL_API_KEY'] ?? "", worker: process.env['EMAIL_WORKER_SECRET'] ?? "" }, id);
  }
  return { success: true };
});