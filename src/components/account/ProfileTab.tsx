import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Eye, Loader2, RotateCcw, Save, XCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AvatarEditor } from "./AvatarEditor";
import { db, errMsg } from "@/lib/accountApi";
import { toast } from "@/hooks/use-toast";

const SOCIALS = [
  ["facebook", "Facebook", /^https:\/\/(www\.|m\.)?(facebook|fb)\.com\/.+/i],
  ["instagram", "Instagram", /^https:\/\/(www\.)?instagram\.com\/.+/i],
  ["tiktok", "TikTok", /^https:\/\/(www\.)?tiktok\.com\/@.+/i],
  ["youtube", "YouTube", /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\/.+/i],
  ["discord", "Discord username", /^[a-z0-9_.]{2,32}$/i],
  ["website", "Website", /^https:\/\/[^\s.]+\.[^\s]+$/i],
] as const;
const RESERVED = ["admin", "support", "root", "system", "moderator", "babagaming", "official"];
const FIELD_VIS = [["show_bio", "Bio"], ["show_location", "Country & city"], ["show_join_date", "Join date"]] as const;

type Form = { full_name: string; username: string; bio: string; phone: string; date_of_birth: string; gender: string; country: string; city: string; social_links: Record<string, string>; is_public: boolean; privacy: Record<string, boolean> };

export const ProfileTab = () => {
  const { user, profile, refreshProfile } = useAuth();
  const initial = useMemo<Form>(() => ({
    full_name: profile?.full_name || "", username: profile?.username || "", bio: profile?.bio || "", phone: profile?.phone || "",
    date_of_birth: profile?.date_of_birth || "", gender: profile?.gender || "", country: profile?.country || "", city: profile?.city || "",
    social_links: { ...(profile?.social_links || {}) }, is_public: !!profile?.is_public,
    privacy: { show_bio: true, show_location: true, show_socials: true, show_join_date: true, ...(profile?.privacy || {}) },
  }), [profile]);
  const [f, setF] = useState<Form>(initial);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [uStatus, setUStatus] = useState<"idle" | "checking" | "ok" | "taken" | "invalid">("idle");

  useEffect(() => setF(initial), [initial]);
  const dirty = JSON.stringify(f) !== JSON.stringify(initial);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const cooldownDays = profile?.username_changed_at ? Math.max(0, 30 - Math.floor((Date.now() - new Date(profile.username_changed_at).getTime()) / 86400000)) : 0;

  useEffect(() => {
    const u = f.username.trim();
    if (u === (profile?.username || "")) { setUStatus("idle"); return; }
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(u) || RESERVED.includes(u.toLowerCase())) { setUStatus("invalid"); return; }
    setUStatus("checking");
    const t = setTimeout(async () => {
      const { data, error } = await db.rpc("username_available", { p_username: u });
      setUStatus(error ? "idle" : data ? "ok" : "taken");
    }, 450);
    return () => clearTimeout(t);
  }, [f.username, profile?.username]);

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (f.full_name.length > 60) e.full_name = "Max 60 characters";
    if (f.bio.length > 160) e.bio = "Max 160 characters";
    if (f.phone && !/^\+?[0-9]{7,15}$/.test(f.phone.replace(/[\s-]/g, ""))) e.phone = "Enter a valid phone number, e.g. +9779800000000";
    if (f.date_of_birth) {
      const age = (Date.now() - new Date(f.date_of_birth).getTime()) / (365.25 * 86400000);
      if (age < 13) e.date_of_birth = "You must be at least 13"; else if (age > 120) e.date_of_birth = "Enter a valid date";
    }
    if (uStatus === "invalid") e.username = "3-20 letters, numbers or underscores (not reserved)";
    if (uStatus === "taken") e.username = "That username is taken";
    for (const [k, label, re] of SOCIALS) { const v = f.social_links[k]?.trim(); if (v && !re.test(v)) e[`s_${k}`] = k === "discord" ? "Invalid Discord username" : `Enter a full https link to your ${label}`; }
    return e;
  }, [f, uStatus]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));

  const save = async () => {
    if (Object.keys(errors).length || uStatus === "checking") { toast({ title: "Please fix the highlighted fields", variant: "destructive" }); return; }
    setSaving(true);
    try {
      const links = Object.fromEntries(Object.entries(f.social_links).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
      const payload: Record<string, unknown> = {
        full_name: f.full_name.trim() || null, bio: f.bio.trim() || null, phone: f.phone.replace(/[\s-]/g, "") || null,
        date_of_birth: f.date_of_birth || null, gender: f.gender || null, country: f.country.trim() || null, city: f.city.trim() || null,
        social_links: links, is_public: f.is_public, privacy: { ...(profile?.privacy || {}), ...f.privacy },
      };
      if (f.username.trim() !== (profile?.username || "")) payload.username = f.username.trim();
      const { error } = await db.from("profiles").update(payload).eq("id", user!.id);
      if (error) throw error;
      await refreshProfile();
      toast({ title: "Profile saved" });
    } catch (e) { toast({ title: "Could not save profile", description: errMsg(e), variant: "destructive" }); }
    setSaving(false);
  };

  const saveAvatar = async (url: string | null) => {
    const { error } = await db.from("profiles").update({ avatar_url: url }).eq("id", user!.id);
    if (error) throw error;
    await refreshProfile();
    toast({ title: url ? "Photo updated" : "Photo removed" });
  };

  const name = f.full_name || f.username || user?.email?.split("@")[0] || "User";

  return (
    <div className="space-y-5">
      <Card title="Profile photo"><AvatarEditor userId={user!.id} url={profile?.avatar_url} fallback={name[0]?.toUpperCase()} onChange={saveAvatar} /><p className="mt-3 text-xs text-muted-foreground">JPG, PNG or WebP, up to 5 MB. You can crop and zoom before saving.</p></Card>

      <Card title="Personal information">
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Full name" err={errors.full_name}><Input value={f.full_name} maxLength={60} onChange={(e) => set("full_name", e.target.value)} placeholder="Your name" /></F>
          <F label="Username" err={errors.username} hint={cooldownDays ? `You can change your username again in ${cooldownDays} day(s)` : "Can be changed once every 30 days"}>
            <div className="relative"><Input value={f.username} disabled={cooldownDays > 0} maxLength={20} onChange={(e) => set("username", e.target.value)} placeholder="gamer_123" className="pr-9" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2">{uStatus === "checking" ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : uStatus === "ok" ? <CheckCircle2 className="h-4 w-4 text-primary" /> : uStatus === "taken" || uStatus === "invalid" ? <XCircle className="h-4 w-4 text-destructive" /> : null}</span></div>
          </F>
          <F label={`Bio (${f.bio.length}/160)`} err={errors.bio} full><Textarea value={f.bio} maxLength={160} rows={3} onChange={(e) => set("bio", e.target.value)} placeholder="Tell other players about yourself" /></F>
          <F label="Phone number" err={errors.phone} hint="Saved to your account (not verified by SMS)"><Input type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+977 98XXXXXXXX" /></F>
          <F label="Date of birth" err={errors.date_of_birth}><Input type="date" value={f.date_of_birth} max={new Date().toISOString().slice(0, 10)} onChange={(e) => set("date_of_birth", e.target.value)} /></F>
          <F label="Gender"><Select value={f.gender || "none"} onValueChange={(v) => set("gender", v === "none" ? "" : v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Prefer not to say</SelectItem><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></F>
          <F label="Country"><Input value={f.country} maxLength={56} onChange={(e) => set("country", e.target.value)} placeholder="Nepal" /></F>
          <F label="City"><Input value={f.city} maxLength={60} onChange={(e) => set("city", e.target.value)} placeholder="Kathmandu" /></F>
        </div>
      </Card>


      <Card title="Profile visibility">
        <Row label="Public profile" desc="Let other players see your profile card"><Switch checked={f.is_public} onCheckedChange={(v) => set("is_public", v)} /></Row>
        {FIELD_VIS.map(([k, label]) => <Row key={k} label={`Show ${label.toLowerCase()}`} desc={f.is_public ? "Visible on your public profile" : "Only applies when your profile is public"}><Switch disabled={!f.is_public} checked={!!f.privacy[k]} onCheckedChange={(v) => set("privacy", { ...f.privacy, [k]: v })} /></Row>)}
      </Card>

      <div className="sticky bottom-20 z-10 flex flex-wrap gap-2 rounded-2xl border border-border/40 bg-card/95 p-3 backdrop-blur md:bottom-4">
        <Button onClick={save} disabled={saving || !dirty} className="flex-1 sm:flex-none">{saving ? <Loader2 className="animate-spin" /> : <Save />} Save changes</Button>
        <Button variant="outline" onClick={() => setPreview(true)}><Eye /> Preview</Button>
        <Button variant="ghost" onClick={() => setF(initial)} disabled={!dirty || saving}><RotateCcw /> Reset</Button>
        {dirty && <span className="self-center text-xs text-muted-foreground">Unsaved changes</span>}
      </div>

      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent className="max-w-[calc(100vw-1.5rem)] sm:max-w-sm">
          <DialogHeader><DialogTitle>Public profile preview</DialogTitle></DialogHeader>
          {!f.is_public ? <p className="text-sm text-muted-foreground">Your profile is private. Other players only see your username.</p> : null}
          <div className="flex flex-col items-center gap-2 text-center">
            <Avatar className="h-20 w-20"><AvatarImage src={profile?.avatar_url || undefined} /><AvatarFallback>{name[0]?.toUpperCase()}</AvatarFallback></Avatar>
            <p className="text-lg font-bold">{f.is_public ? name : f.username || "Player"}</p>
            {f.username && <p className="text-sm text-muted-foreground">@{f.username}</p>}
            {f.is_public && f.privacy.show_bio && f.bio && <p className="text-sm">{f.bio}</p>}
            {f.is_public && f.privacy.show_location && (f.city || f.country) && <p className="text-xs text-muted-foreground">{[f.city, f.country].filter(Boolean).join(", ")}</p>}
            {f.is_public && f.privacy.show_join_date && profile?.created_at && <p className="text-xs text-muted-foreground">Joined {new Date(profile.created_at).toLocaleDateString()}</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const Card = ({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) => (
  <section className="rounded-3xl border border-border/30 bg-card p-4 sm:p-6"><h2 className="font-bold text-foreground">{title}</h2>{desc && <p className="mt-1 text-xs text-muted-foreground">{desc}</p>}<div className="mt-4">{children}</div></section>
);
export const F = ({ label, err, hint, full, children }: { label: string; err?: string; hint?: string; full?: boolean; children: React.ReactNode }) => (
  <div className={`min-w-0 space-y-1.5 ${full ? "sm:col-span-2" : ""}`}><Label>{label}</Label>{children}{err ? <p className="text-xs text-destructive">{err}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}</div>
);
export const Row = ({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-3 border-b border-border/20 py-3 last:border-0"><div className="min-w-0"><p className="text-sm font-medium">{label}</p>{desc && <p className="text-xs text-muted-foreground">{desc}</p>}</div><div className="shrink-0">{children}</div></div>
);
