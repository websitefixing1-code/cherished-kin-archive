import { supabase } from "@/integrations/supabase/client";

// Untyped handle for tables/RPCs added outside the generated types
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db = supabase as any;

export const errMsg = (e: unknown, fallback = "Something went wrong. Please try again.") => {
  const m = e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : "";
  if (!m) return fallback;
  if (/rate limit|too many/i.test(m)) return "Too many requests. Please wait a while and try again.";
  if (/expired/i.test(m)) return "This link or code has expired. Please request a new one.";
  return m;
};

export const parseUA = (ua = "") => {
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad|iPod/i.test(ua) ? "iOS" : /Windows/i.test(ua) ? "Windows" : /Mac OS/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "Unknown OS";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const device = /Mobi|Android|iPhone/i.test(ua) ? "Phone" : /iPad|Tablet/i.test(ua) ? "Tablet" : "Computer";
  return { os, browser, device };
};

/** Current session id from the JWT (used to mark "this device"). */
export const currentSessionId = async () => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return null;
  try { return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).session_id as string; } catch { return null; }
};

/** True when the user signed in within the last `minutes`. */
export const isRecentlyAuthenticated = async (minutes = 10) => {
  const { data } = await supabase.auth.getUser();
  const last = data.user?.last_sign_in_at;
  return !!last && Date.now() - new Date(last).getTime() < minutes * 60_000;
};

/** Verify a password by signing in again (also refreshes last_sign_in_at). */
export const verifyPassword = async (email: string, password: string) => {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(/invalid/i.test(error.message) ? "Incorrect password" : error.message);
};

/** Record a sign-in in login history and flag new devices. */
export const recordLogin = async (userId: string, method: string) => {
  try {
    const key = `lh_recorded_${userId}`;
    const sid = await currentSessionId();
    if (!sid || sessionStorage.getItem(key) === sid) return;
    sessionStorage.setItem(key, sid);
    const ua = navigator.userAgent;
    const { os, browser, device } = parseUA(ua);
    const { data: prev } = await db.from("login_history").select("id").eq("user_id", userId).eq("os", os).eq("browser", browser).limit(1);
    const { count } = await db.from("login_history").select("id", { count: "exact", head: true }).eq("user_id", userId);
    await db.from("login_history").insert({ user_id: userId, session_id: sid, os, browser, device, user_agent: ua.slice(0, 400), method, is_new_device: (count ?? 0) > 0 && !(prev && prev.length) });
  } catch (e) { console.warn("[login-history]", e); }
};

export const PROFILE_FIELDS = [
  ["avatar_url", "Profile photo"], ["full_name", "Full name"], ["username", "Username"], ["bio", "Bio"],
  ["phone", "Phone number"], ["date_of_birth", "Date of birth"], ["country", "Country"], ["city", "City"],
] as const;

export const completion = (p: Record<string, unknown> | null | undefined) => {
  if (!p) return { pct: 0, missing: PROFILE_FIELDS.map((f) => f[1]) };
  const links = (p.social_links as Record<string, string>) || {};
  const checks = [...PROFILE_FIELDS.map(([k, label]) => [!!p[k], label] as const), [Object.values(links).some(Boolean), "A social link"] as const];
  const done = checks.filter((c) => c[0]).length;
  return { pct: Math.round((done / checks.length) * 100), missing: checks.filter((c) => !c[0]).map((c) => c[1]) };
};

export const downloadJson = (name: string, data: unknown) => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const fmtDate = (d: string | null | undefined, tz?: string) => {
  if (!d) return "—";
  try { return new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short", timeZone: tz || undefined }); } catch { return new Date(d).toLocaleString(); }
};
