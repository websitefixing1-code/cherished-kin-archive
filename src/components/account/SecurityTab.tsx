import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Copy, Download, KeyRound, Laptop, Loader2, LogOut, Mail, Smartphone } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, F, Row } from "./ProfileTab";
import { useReauth } from "./ReauthDialog";
import { currentSessionId, db, errMsg, fmtDate, parseUA, verifyPassword } from "@/lib/accountApi";
import { toast } from "@/hooks/use-toast";
import { productionUrl } from "@/config/site";

const strength = (p: string) => {
  let s = 0; if (p.length >= 8) s++; if (p.length >= 12) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
  return { score: s, label: ["Very weak", "Weak", "Fair", "Good", "Strong", "Very strong"][s] };
};
type Sess = { id: string; created_at: string; updated_at: string; refreshed_at: string | null; user_agent: string | null; ip: string | null; aal: string };
type Login = { id: string; created_at: string; os: string; browser: string; device: string; method: string; is_new_device: boolean };

export const SecurityTab = () => {
  const { user, profile } = useAuth();
  const tz = profile?.preferences?.timezone;
  const { require, dialog } = useReauth();
  const [busy, setBusy] = useState<string | null>(null);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [identities, setIdentities] = useState(user?.identities || []);
  const [factors, setFactors] = useState<{ id: string; friendly_name?: string; status: string; created_at: string }[] | null>(null);
  const [enroll, setEnroll] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  const [codeStatus, setCodeStatus] = useState<{ total: number; remaining: number; created_at: string | null } | null>(null);
  const [sessions, setSessions] = useState<Sess[] | null>(null);
  const [mySid, setMySid] = useState<string | null>(null);
  const [logins, setLogins] = useState<Login[] | null>(null);

  const hasPassword = identities.some((i) => i.provider === "email");
  const google = identities.find((i) => i.provider === "google");
  const s = useMemo(() => strength(pw.next), [pw.next]);
  const run = async (k: string, fn: () => Promise<void>) => { setBusy(k); try { await fn(); } catch (e) { toast({ title: "Something went wrong", description: errMsg(e), variant: "destructive" }); } setBusy(null); };

  const load = useCallback(async () => {
    const [{ data: u }, f, cs, ss, lh, sid] = await Promise.all([
      supabase.auth.getUser(), supabase.auth.mfa.listFactors(), db.rpc("backup_codes_status"), db.rpc("list_my_sessions"),
      db.from("login_history").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(50), currentSessionId(),
    ]);
    setIdentities(u.user?.identities || []);
    setFactors((f.data?.totp || []) as never);
    setCodeStatus(cs.data || { total: 0, remaining: 0, created_at: null });
    setSessions(ss.data || []); setLogins(lh.data || []); setMySid(sid);
  }, [user]);
  useEffect(() => { void load(); }, [load]);

  // Password
  const changePassword = () => {
    if (pw.next !== pw.confirm) return toast({ title: "Passwords don't match", variant: "destructive" });
    if (pw.next.length < 8 || s.score < 2) return toast({ title: "Choose a stronger password", description: "At least 8 characters with a mix of letters, numbers or symbols.", variant: "destructive" });
    if (hasPassword && pw.next === pw.current) return toast({ title: "New password must be different", variant: "destructive" });
    void run("pw", async () => {
      if (hasPassword) await verifyPassword(user!.email!, pw.current);
      const { error } = await supabase.auth.updateUser({ password: pw.next }); if (error) throw error;
      setPw({ current: "", next: "", confirm: "" }); await load();
      toast({ title: hasPassword ? "Password changed" : "Password created", description: hasPassword ? "Other devices stay signed in — sign them out below if needed." : "You can now also sign in with email and password." });
    });
  };
  const sendReset = () => run("reset", async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(user!.email!, { redirectTo: productionUrl("/reset-password") }); if (error) throw error;
    toast({ title: "Reset link sent", description: `Check ${user!.email}. The link expires in 1 hour.` });
  });

  // Google
  const connectGoogle = () => run("google", async () => {
    const { error } = await supabase.auth.linkIdentity({ provider: "google", options: { redirectTo: productionUrl("/account?tab=security&linked=google") } });
    if (error) throw error;
  });
  const disconnectGoogle = () => {
    if (!google) return;
    if (identities.length < 2) return toast({ title: "Can't disconnect", description: "Google is your only way to sign in. Create a password first.", variant: "destructive" });
    require(() => run("google", async () => { const { error } = await supabase.auth.unlinkIdentity(google); if (error) throw error; await load(); toast({ title: "Google disconnected" }); }));
  };

  // 2FA
  const verifiedFactor = factors?.find((f) => f.status === "verified");
  const startEnroll = () => require(() => run("mfa", async () => {
    for (const f of factors || []) if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `Authenticator ${new Date().toISOString().slice(0, 10)}` });
    if (error) throw error;
    setEnroll({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret }); setCode("");
  }));
  const confirmEnroll = () => run("mfa", async () => {
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: enroll!.id, code: code.trim() });
    if (error) throw new Error(/invalid/i.test(error.message) ? "That code is incorrect or expired" : error.message);
    setEnroll(null);
    const { data: c, error: e2 } = await db.rpc("generate_backup_codes"); if (!e2) setCodes(c);
    await load(); toast({ title: "Two-factor authentication is on" });
  });
  const disable2fa = () => require(() => run("mfa", async () => {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.currentLevel !== "aal2") throw new Error("Sign out and back in with your authenticator code, then try again.");
    for (const f of factors || []) { const { error } = await supabase.auth.mfa.unenroll({ factorId: f.id }); if (error) throw error; }
    await load(); toast({ title: "Two-factor authentication turned off" });
  }));
  const regenCodes = () => require(() => run("codes", async () => { const { data, error } = await db.rpc("generate_backup_codes"); if (error) throw error; setCodes(data); await load(); }));

  // Sessions
  const revoke = (id: string) => run(id, async () => { const { error } = await db.rpc("revoke_my_session", { p_session_id: id }); if (error) throw error; await load(); toast({ title: "Device signed out", description: "It will be fully logged out within an hour at most." }); });
  const signOutOthers = () => run("others", async () => { const { error } = await supabase.auth.signOut({ scope: "others" }); if (error) throw error; await load(); toast({ title: "Signed out of all other devices" }); });

  const copyCodes = async () => { await navigator.clipboard.writeText(codes!.join("\n")); toast({ title: "Codes copied" }); };
  const saveCodes = () => { const url = URL.createObjectURL(new Blob([`Baba Gaming Store backup codes for ${user?.email}\nEach code works once.\n\n${codes!.join("\n")}\n`], { type: "text/plain" })); const a = document.createElement("a"); a.href = url; a.download = "backup-codes.txt"; a.click(); URL.revokeObjectURL(url); };

  const newDevices = (logins || []).filter((l) => l.is_new_device && +new Date(l.created_at) > Date.now() - 7 * 86400000);
  const score = [!!user?.email_confirmed_at, hasPassword, !!verifiedFactor, (codeStatus?.remaining || 0) > 0].filter(Boolean).length;

  return (
    <div className="space-y-5">
      {dialog}
      <Card title="Security checkup" desc={`${score} of 4 protections enabled`}>
        <Progress value={score * 25} className="h-2" />
        <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
          {[[!!user?.email_confirmed_at, "Email verified"], [hasPassword, "Password set"], [!!verifiedFactor, "Two-factor authentication"], [(codeStatus?.remaining || 0) > 0, "Backup codes saved"]].map(([ok, l]) => <li key={String(l)} className="flex items-center gap-2">{ok ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <AlertTriangle className="h-4 w-4 text-muted-foreground" />}{l}</li>)}
        </ul>
        {newDevices.length > 0 && <div className="mt-3 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm"><b>New sign-in{newDevices.length > 1 ? "s" : ""} detected</b> from {newDevices.map((d) => `${d.browser} on ${d.os}`).join(", ")} in the last 7 days. Not you? Change your password and sign out other devices.</div>}
      </Card>

      <Card title={hasPassword ? "Change password" : "Create a password"} desc={hasPassword ? undefined : "Add a password so you can also sign in with email"}>
        <div className="grid gap-4 sm:grid-cols-3">
          {hasPassword && <F label="Current password"><Input type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></F>}
          <F label="New password" hint={pw.next ? `Strength: ${s.label}` : "At least 8 characters"}><Input type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></F>
          <F label="Confirm new password" err={pw.confirm && pw.confirm !== pw.next ? "Doesn't match" : undefined}><Input type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></F>
        </div>
        {pw.next && <Progress value={(s.score / 5) * 100} className="mt-3 h-1.5" />}
        <div className="mt-4 flex flex-wrap gap-2"><Button onClick={changePassword} disabled={busy === "pw" || !pw.next || (hasPassword && !pw.current)}>{busy === "pw" && <Loader2 className="animate-spin" />}<KeyRound /> {hasPassword ? "Update password" : "Create password"}</Button>
          {hasPassword && <Button variant="ghost" onClick={sendReset} disabled={busy === "reset"}>{busy === "reset" && <Loader2 className="animate-spin" />} Forgot it? Email me a reset link</Button>}</div>
      </Card>

      <Card title="Sign-in methods">
        <Row label="Email & password" desc={hasPassword ? user?.email : "Not set up"}>{hasPassword ? <Badge variant="secondary">Connected</Badge> : <Badge variant="outline">Off</Badge>}</Row>
        <Row label="Google" desc={google ? String(google.identity_data?.email || "Connected") : "Sign in with your Google account"}>
          {google ? <Button size="sm" variant="outline" onClick={disconnectGoogle} disabled={busy === "google"}>{busy === "google" && <Loader2 className="animate-spin" />} Disconnect</Button> : <Button size="sm" onClick={connectGoogle} disabled={busy === "google"}>{busy === "google" && <Loader2 className="animate-spin" />} Connect</Button>}
        </Row>
        <Row label="Email verification" desc={user?.email_confirmed_at ? `Verified ${fmtDate(user.email_confirmed_at, tz)}` : "Not verified — see the Account tab to resend"}><Mail className="h-4 w-4 text-primary" /></Row>
      </Card>

      <Card title="Two-factor authentication" desc="Ask for a 6-digit code from an authenticator app (Google Authenticator, Authy, Microsoft Authenticator) when you sign in">
        {factors === null ? <Skeleton className="h-10 w-full" /> : verifiedFactor ? (
          <div className="flex flex-wrap items-center gap-3"><Badge>On</Badge><span className="text-sm text-muted-foreground">Since {fmtDate(verifiedFactor.created_at, tz)}</span><Button size="sm" variant="outline" className="ml-auto text-destructive" onClick={disable2fa} disabled={busy === "mfa"}>Turn off</Button></div>
        ) : <Button onClick={startEnroll} disabled={busy === "mfa"}>{busy === "mfa" && <Loader2 className="animate-spin" />}<Smartphone /> Set up authenticator app</Button>}
        {verifiedFactor && <div className="mt-4 border-t border-border/20 pt-4"><p className="text-sm font-medium">Backup codes</p><p className="text-xs text-muted-foreground">{codeStatus?.total ? `${codeStatus.remaining} of ${codeStatus.total} unused · created ${fmtDate(codeStatus.created_at, tz)}` : "No backup codes yet"}. Use one if you lose your phone.</p><Button size="sm" variant="outline" className="mt-2" onClick={regenCodes} disabled={busy === "codes"}>{codeStatus?.total ? "Generate new codes" : "Generate codes"}</Button></div>}
      </Card>

      <Card title="Active devices" desc="Devices currently signed in to your account">
        {sessions === null ? <Skeleton className="h-16 w-full" /> : sessions.length === 0 ? <p className="text-sm text-muted-foreground">No active sessions found.</p> :
          <div className="space-y-2">{sessions.map((x) => { const d = parseUA(x.user_agent || ""); const me = x.id === mySid; return (
            <div key={x.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-border/30 p-3">
              {d.device === "Phone" ? <Smartphone className="h-5 w-5 text-primary" /> : <Laptop className="h-5 w-5 text-primary" />}
              <div className="min-w-0 flex-1"><p className="text-sm font-medium">{d.browser} on {d.os} {me && <Badge className="ml-1 text-[10px]">This device</Badge>}</p><p className="truncate text-xs text-muted-foreground">Last active {fmtDate(x.refreshed_at || x.updated_at, tz)}{x.ip ? ` · IP ${x.ip}` : ""}{x.aal === "aal2" ? " · 2FA" : ""}</p></div>
              {!me && <Button size="sm" variant="ghost" className="text-destructive" onClick={() => revoke(x.id)} disabled={busy === x.id}>{busy === x.id ? <Loader2 className="animate-spin" /> : <LogOut />} Sign out</Button>}
            </div>); })}</div>}
        <Button variant="outline" className="mt-3" onClick={signOutOthers} disabled={busy === "others" || (sessions?.length || 0) < 2}>{busy === "others" && <Loader2 className="animate-spin" />} Sign out all other devices</Button>
      </Card>

      <Card title="Sign-in history" desc="Your last 50 sign-ins">
        {logins === null ? <Skeleton className="h-16 w-full" /> : logins.length === 0 ? <p className="text-sm text-muted-foreground">No sign-ins recorded yet. New sign-ins will appear here.</p> :
          <div className="max-h-80 space-y-1 overflow-y-auto">{logins.map((l) => <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border/20 py-2 text-sm last:border-0"><span className="min-w-0">{l.browser} on {l.os} · <span className="capitalize text-muted-foreground">{l.method}</span> {l.is_new_device && <Badge variant="destructive" className="text-[10px]">New device</Badge>}</span><span className="text-xs text-muted-foreground">{fmtDate(l.created_at, tz)}</span></div>)}</div>}
      </Card>

      <Dialog open={!!enroll} onOpenChange={(o) => !o && busy !== "mfa" && setEnroll(null)}>
        <DialogContent className="max-w-[calc(100vw-1.5rem)] sm:max-w-sm">
          <DialogHeader><DialogTitle>Set up authenticator</DialogTitle><DialogDescription>Scan this QR code with your app, then enter the 6-digit code it shows.</DialogDescription></DialogHeader>
          {enroll && <><img src={enroll.qr} alt="2FA QR code" className="mx-auto h-44 w-44 rounded-lg bg-background p-2" /><p className="break-all text-center font-mono text-xs text-muted-foreground">Or enter key: {enroll.secret}</p></>}
          <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className="text-center text-lg tracking-widest" />
          <DialogFooter><Button onClick={confirmEnroll} disabled={code.length !== 6 || busy === "mfa"}>{busy === "mfa" && <Loader2 className="animate-spin" />} Verify & turn on</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!codes} onOpenChange={(o) => !o && setCodes(null)}>
        <DialogContent className="max-w-[calc(100vw-1.5rem)] sm:max-w-sm">
          <DialogHeader><DialogTitle>Save your backup codes</DialogTitle><DialogDescription>Each code works once. Store them somewhere safe — you won't see them again.</DialogDescription></DialogHeader>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-3 font-mono text-sm">{codes?.map((c) => <span key={c}>{c}</span>)}</div>
          <DialogFooter className="gap-2"><Button variant="outline" onClick={copyCodes}><Copy /> Copy</Button><Button variant="outline" onClick={saveCodes}><Download /> Download</Button><Button onClick={() => setCodes(null)}>I saved them</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
