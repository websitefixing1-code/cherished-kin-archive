import { useEffect, useState } from "react";
import { Bell, Download, Loader2, Mail, PauseCircle, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Card, Row } from "./ProfileTab";
import { useReauth } from "./ReauthDialog";
import { db, downloadJson, errMsg } from "@/lib/accountApi";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { toast } from "@/hooks/use-toast";
import { productionUrl } from "@/config/site";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NOTIF = [
  ["orders", "Order updates", "Status changes on your top-ups"],
  ["payments", "Payments & wallet", "Credits, refunds and receipts"],
  ["security", "Security alerts", "New sign-ins and account changes"],
  ["promotions", "Offers & promotions", "Deals and discount codes"],
  ["announcements", "Announcements", "Store news and maintenance"],
] as const;

export const AccountTab = () => {
  const { user, profile, refreshProfile, logout } = useAuth();
  const { require, dialog } = useReauth();
  const push = usePushNotifications();
  const [newEmail, setNewEmail] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [notif, setNotif] = useState<Record<string, boolean>>({});
  const [confirm, setConfirm] = useState<null | "deactivate" | "delete">(null);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    setNotif({
      orders: true,
      payments: true,
      security: true,
      promotions: false,
      announcements: true,
      email: true,
      ...(profile?.notification_prefs || {}),
    });
  }, [profile]);

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } catch (e) {
      toast({ title: "Something went wrong", description: errMsg(e), variant: "destructive" });
    }
    setBusy(null);
  };

  const patch = (payload: Record<string, unknown>, msg: string) =>
    run(msg, async () => {
      const { error } = await db.from("profiles").update(payload).eq("id", user!.id);
      if (error) throw error;
      await refreshProfile();
      toast({ title: msg });
    });

  const verified = !!user?.email_confirmed_at;
  const pendingEmail = (user as unknown as { new_email?: string })?.new_email;

  const changeEmail = () => {
    const e = newEmail.trim().toLowerCase();
    if (!EMAIL_RE.test(e)) return toast({ title: "Enter a valid email address", variant: "destructive" });
    if (e === user?.email) return toast({ title: "That's already your email", variant: "destructive" });
    require(() =>
      run("email", async () => {
        const { error } = await supabase.auth.updateUser(
          { email: e },
          { emailRedirectTo: productionUrl("/account?tab=settings") }
        );
        if (error) throw error;
        setNewEmail("");
        toast({
          title: "Check both inboxes",
          description: `Confirm the change from ${user?.email} and ${e}.`,
        });
      })
    );
  };

  const resend = (type: "signup" | "email_change") =>
    run("resend", async () => {
      const { error } = await supabase.auth.resend(
        type === "signup"
          ? { type, email: user!.email!, options: { emailRedirectTo: productionUrl("/account") } }
          : { type, email: pendingEmail! }
      );
      if (error) throw error;
      toast({ title: "Email sent", description: "It can take a few minutes. Check spam too." });
    });

  const exportData = () =>
    run("export", async () => {
      const uid = user!.id;
      const q = async (t: string, col = "user_id") => {
        const { data, error } = await db.from(t).select("*").eq(col, uid);
        return error ? { error: error.message } : data;
      };
      const [orders, payments, logins, methods, billing, notifications, wishlist, tickets, referrals] =
        await Promise.all([
          q("product_orders"),
          q("payments"),
          q("login_history"),
          q("payout_methods"),
          q("billing_info"),
          q("user_notifications"),
          q("wishlists"),
          q("support_tickets"),
          q("referrals", "referrer_id"),
        ]);
      downloadJson(`my-account-data-${new Date().toISOString().slice(0, 10)}.json`, {
        exported_at: new Date().toISOString(),
        account: {
          id: uid,
          email: user!.email,
          created_at: user!.created_at,
          last_sign_in_at: user!.last_sign_in_at,
          providers: user!.identities?.map((i) => i.provider),
        },
        profile,
        orders,
        payments,
        login_history: logins,
        payout_methods: methods,
        billing,
        notifications,
        wishlist,
        support_tickets: tickets,
        referrals,
      });
      toast({ title: "Your data has been downloaded" });
    });

  const deactivate = () =>
    require(() =>
      run("deactivate", async () => {
        const { error } = await db
          .from("profiles")
          .update({ deactivated_at: new Date().toISOString() })
          .eq("id", user!.id);
        if (error) throw error;
        toast({ title: "Account deactivated", description: "Sign in any time and reactivate from My Profile." });
        await supabase.auth.signOut({ scope: "global" });
        await logout();
      })
    );

  const del = () =>
    require(
      () =>
        run("delete", async () => {
          const { error } = await db.rpc("delete_my_account");
          if (error) throw error;
          localStorage.clear();
          toast({ title: "Account deleted", description: "Your account and personal data were removed." });
          window.location.href = "/";
        }),
      10
    );

  return (
    <div className="space-y-5">
      {dialog}

      <Card title="Email address" desc="Used to sign in and for receipts">
        <div className="flex flex-wrap items-center gap-2">
          <Mail className="h-4 w-4 text-primary" />
          <span className="break-all font-medium">{user?.email}</span>
          {verified ? <Badge variant="secondary">Verified</Badge> : <Badge variant="destructive">Not verified</Badge>}
        </div>
        {!verified && (
          <Button
            size="sm"
            variant="outline"
            className="mt-3"
            disabled={busy === "resend"}
            onClick={() => resend("signup")}
          >
            {busy === "resend" && <Loader2 className="animate-spin" />} Resend verification email
          </Button>
        )}
        {pendingEmail && (
          <div className="mt-3 rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm">
            Waiting for confirmation of <b className="break-all">{pendingEmail}</b>.{" "}
            <Button variant="link" className="h-auto p-0" onClick={() => resend("email_change")}>
              Resend
            </Button>
          </div>
        )}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            placeholder="New email address"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
          />
          <Button onClick={changeEmail} disabled={busy === "email" || !newEmail}>
            {busy === "email" && <Loader2 className="animate-spin" />} Change email
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          We'll send a confirmation link to both your current and new address. The change only happens after you confirm.
        </p>
      </Card>

      <Card title="Notifications">
        <Row
          label="Browser push notifications"
          desc={
            !push.isSupported
              ? "Not supported on this browser"
              : push.permission === "denied"
              ? "Blocked — allow notifications in your browser settings"
              : push.isEnabled
              ? "Enabled on this device"
              : "Off on this device"
          }
        >
          {push.isEnabled ? (
            <Badge>
              <Bell className="mr-1 h-3 w-3" /> On
            </Badge>
          ) : (
            <Button
              size="sm"
              variant="outline"
              disabled={!push.isSupported || push.permission === "denied"}
              onClick={async () => {
                const r = await push.requestPermission();
                toast({
                  title: r === "granted" ? "Push notifications enabled" : "Notifications were not allowed",
                });
              }}
            >
              Enable
            </Button>
          )}
        </Row>
        {NOTIF.map(([k, l, d]) => (
          <Row key={k} label={l} desc={d}>
            <Switch
              checked={!!notif[k]}
              disabled={k === "security"}
              onCheckedChange={(v) => setNotif({ ...notif, [k]: v })}
            />
          </Row>
        ))}
        <Row label="Email me too" desc="Also send important updates by email">
          <Switch checked={!!notif.email} onCheckedChange={(v) => setNotif({ ...notif, email: v })} />
        </Row>
        <p className="mt-2 text-xs text-muted-foreground">Security alerts are always on to protect your account.</p>
        <Button
          className="mt-3"
          onClick={() => patch({ notification_prefs: notif }, "Notification settings saved")}
          disabled={busy !== null}
        >
          Save notification settings
        </Button>
      </Card>

      <Card title="Your data" desc="Download a copy of your profile, orders, payments, sign-ins and more">
        <Button variant="outline" onClick={exportData} disabled={busy === "export"}>
          {busy === "export" ? <Loader2 className="animate-spin" /> : <Download />} Download my data
        </Button>
      </Card>

      <Card title="Close account">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={() => setConfirm("deactivate")}>
            <PauseCircle /> Deactivate
          </Button>
          <Button
            variant="outline"
            className="border-destructive/50 text-destructive hover:bg-destructive/10"
            onClick={() => {
              setTyped("");
              setConfirm("delete");
            }}
          >
            <Trash2 /> Delete permanently
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Deactivating signs you out everywhere and hides your profile; you can come back any time. Deleting removes
          your account and remaining wallet balance forever.
        </p>
      </Card>

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent className="max-w-[calc(100vw-1.5rem)] sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm === "delete" ? "Delete your account forever?" : "Deactivate your account?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === "delete"
                ? `This cannot be undone. Your wallet balance (Rs ${Number(profile?.balance || 0).toFixed(
                    2
                  )}) will be lost. Type DELETE to confirm.`
                : "You'll be signed out on all devices. Sign in again to reactivate."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {confirm === "delete" && (
            <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="DELETE" />
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={confirm === "delete" && typed !== "DELETE"}
              onClick={() => {
                const c = confirm;
                setConfirm(null);
                if (c === "delete") del();
                else deactivate();
              }}
            >
              {confirm === "delete" ? "Delete account" : "Deactivate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
