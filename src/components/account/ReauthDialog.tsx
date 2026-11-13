import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { errMsg, isRecentlyAuthenticated, verifyPassword } from "@/lib/accountApi";
import { productionUrlForCurrentPage } from "@/config/site";

/** Hook: call `require(fn)` to run fn only after a fresh sign-in (password or Google). */
export const useReauth = () => {
  const [pending, setPending] = useState<null | (() => Promise<void> | void)>(null);
  const require = async (fn: () => Promise<void> | void, minutes = 10) => {
    if (await isRecentlyAuthenticated(minutes)) return fn();
    setPending(() => fn);
  };
  const dialog = <ReauthDialog open={!!pending} onClose={() => setPending(null)} onDone={async () => { const fn = pending; setPending(null); await fn?.(); }} />;
  return { require, dialog };
};

const ReauthDialog = ({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => Promise<void> }) => {
  const { user } = useAuth();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const hasPassword = user?.identities?.some((i) => i.provider === "email");
  const hasGoogle = user?.identities?.some((i) => i.provider === "google");

  const submit = async () => {
    setBusy(true); setErr("");
    try { await verifyPassword(user!.email!, pw); setPw(""); await onDone(); } catch (e) { setErr(errMsg(e)); }
    setBusy(false);
  };
  const google = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: productionUrlForCurrentPage() } });
    if (error) { setErr(errMsg(error)); setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-w-[calc(100vw-1.5rem)] sm:max-w-sm">
        <DialogHeader><DialogTitle>Confirm it's you</DialogTitle><DialogDescription>For your security, please sign in again to continue.</DialogDescription></DialogHeader>
        {hasPassword && <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className="space-y-2"><Input type="password" autoComplete="current-password" placeholder="Your password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus /><Button type="submit" className="w-full" disabled={busy || !pw}>{busy && <Loader2 className="animate-spin" />} Continue</Button></form>}
        {hasGoogle && <Button variant="outline" onClick={google} disabled={busy}>Continue with Google</Button>}
        {err && <p className="text-sm text-destructive">{err}</p>}
        <DialogFooter><Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
