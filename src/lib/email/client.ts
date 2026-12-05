import { supabase } from "@/integrations/supabase/client";
import { createMiddleware } from "@tanstack/react-start";
import type { EmailPreferences, EmailRecipient } from "./types";
import { normalizeEmailPreferences } from "./rules";
import { z } from "zod";

export const attachEmailAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});

export async function readEmailPreferences(): Promise<EmailPreferences> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Please sign in.");
  const { data, error } = await supabase.from("user_email_preferences").select("*").eq("user_id",auth.user.id).maybeSingle();
  if (error) throw new Error(error.message);
  return normalizeEmailPreferences(data);
}

export async function saveEmailPreferences(preferences: EmailPreferences) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Please sign in.");
  const { error } = await supabase.from("user_email_preferences").upsert({ user_id: auth.user.id, ...normalizeEmailPreferences(preferences), updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

export async function saveEmailRecipient(recipient: Omit<EmailRecipient,"id"> & { id?: string }) {
  const email = z.string().trim().toLowerCase().email().max(254).parse(recipient.email);
  const payload = { ...recipient, email, name: z.string().trim().max(100).parse(recipient.name) };
  const result = recipient.id ? await supabase.from("email_recipients").update(payload).eq("id",recipient.id) : await supabase.from("email_recipients").insert(payload);
  if (result.error) throw new Error(result.error.message);
}

export async function deleteEmailRecipient(id: string) {
  const { error } = await supabase.from("email_recipients").delete().eq("id",z.string().uuid().parse(id));
  if (error) throw new Error(error.message);
}