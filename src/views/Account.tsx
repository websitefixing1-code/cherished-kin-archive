import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { ProfileTab } from "@/components/account/ProfileTab";
import { AccountTab } from "@/components/account/AccountTab";
import { WalletTab } from "@/components/account/WalletTab";
import { SecurityTab } from "@/components/account/SecurityTab";
import { ArrowLeft, Settings } from "lucide-react";
import { Bell, BellOff, CheckCircle2, ChevronRight, CircleHelp, Headphones, Link as LinkIcon, Loader2, LogOut, Mail, Plus, ReceiptText, Save, Shield, ShieldCheck, User, Wallet } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Header } from "@/components/Header";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { PasswordManagement } from "@/components/account/PasswordManagement";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { TopUpModal } from "@/components/topup/TopUpModal";

const Account = () => {
  const { user, profile, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab");
  const { permission, isSupported, isEnabled, requestPermission } = usePushNotifications();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [username, setUsername] = useState(profile?.username || "");
  const [isLoading, setIsLoading] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  const [isRequestingNotif, setIsRequestingNotif] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [balance, setBalance] = useState(profile?.balance || 0);

  useEffect(() => {
    setFullName(profile?.full_name || "");
    setUsername(profile?.username || "");
    setBalance(profile?.balance || 0);
  }, [profile]);

  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase.channel("account-balance-changes").on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles", filter: `id=eq.${user.id}` }, (payload) => setBalance(Number(payload.new.balance || 0))).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [user?.id]);

  const saveProfile = async () => {
    setIsLoading(true);
    await updateProfile({ full_name: fullName, username });
    setIsLoading(false);
  };

  const toggleGoogle = async () => {
    setIsLinking(true);
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      const identity = currentUser?.identities?.find((item) => item.provider === "google");
      if (identity) {
        const { error } = await supabase.auth.unlinkIdentity(identity);
        if (error) throw error;
        toast({ title: "Google account disconnected" });
      } else {
        const { error } = await supabase.auth.linkIdentity({ provider: "google" });
        if (error) throw error;
      }
    } catch (error: unknown) {
      toast({ title: "Account connection failed", description: error instanceof Error ? error.message : "Please try again.", variant: "destructive" });
    } finally { setIsLinking(false); }
  };

  const enableNotifications = async () => {
    setIsRequestingNotif(true);
    const result = await requestPermission();
    toast(result === "granted" ? { title: "Notifications enabled", description: "Order and credit updates are now active." } : { title: "Notifications blocked", description: "Enable them in your browser settings.", variant: "destructive" });
    setIsRequestingNotif(false);
  };

  const isGoogleUser = profile?.provider === "google";
  const providers = user?.app_metadata?.providers;
  const hasGoogleLinked = (Array.isArray(providers) && providers.includes("google")) || isGoogleUser;
  const displayName = profile?.full_name || profile?.username || user?.email?.split("@")[0] || "User";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto w-full max-w-4xl px-3 py-6 sm:px-6 sm:py-10">
        {tab && ["profile","settings","wallet","security"].includes(tab) ? (<>
          <Button variant="ghost" className="mb-4" onClick={() => setParams({})}><ArrowLeft /> Back to My Profile</Button>
          {tab === "profile" && <ProfileTab />}{tab === "settings" && <AccountTab />}{tab === "wallet" && <WalletTab />}{tab === "security" && <SecurityTab />}
        </>) : (<>
        <div className="mb-6 text-center sm:text-left"><h1 className="text-3xl font-black text-foreground">My Profile</h1><p className="mt-1 text-sm text-muted-foreground">Account, wallet and security settings.</p></div>

        <section className="rounded-3xl border border-border/30 bg-card p-4 shadow-lg sm:p-5">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 shrink-0 border-2 border-primary/50 sm:h-20 sm:w-20"><AvatarImage className="h-full w-full object-cover" src={profile?.avatar_url || undefined} /><AvatarFallback className="bg-primary/10 text-2xl font-black text-primary">{displayName[0]?.toUpperCase()}</AvatarFallback></Avatar>
            <div className="min-w-0 flex-1"><h2 className="truncate text-xl font-bold text-foreground sm:text-2xl">{displayName}</h2><p className="truncate text-sm text-muted-foreground">{user?.email}</p><span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase text-primary"><ShieldCheck className="h-3.5 w-3.5" /> Verified account</span></div>
          </div>
        </section>

        <div className="relative mt-5 p-[1.5px] rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 shadow-xl shadow-indigo-950/20">
          <section className="relative overflow-hidden rounded-[calc(1.5rem-1.5px)] bg-gradient-to-br from-card via-card to-background p-5 sm:p-6">
            <div className="relative z-10"><div className="flex items-center gap-2 text-xl font-black italic"><span className="text-primary">BG</span><span>WALLET</span></div><p className="mt-5 text-sm text-muted-foreground">Wallet Balance</p><p className="text-4xl font-black">Rs {balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p><p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" /> Secured · Instant payment</p><div className="mt-5 grid grid-cols-2 gap-3"><Button className="h-12 rounded-2xl font-bold" onClick={() => setTopUpOpen(true)}><Plus /> Add Balance</Button><Button variant="outline" className="h-12 rounded-2xl font-bold" onClick={() => setParams({ tab: "wallet" })}><ReceiptText /> Transactions</Button></div></div>
            <Wallet className="absolute -bottom-7 -right-4 h-40 w-40 text-primary/10" aria-hidden="true" />
          </section>
        </div>

        <nav className="mt-5 overflow-hidden rounded-3xl border border-border/30 bg-card shadow-lg" aria-label="Profile links">
          <MenuLink icon={<User />} title="My Profile" subtitle="Photo, personal details and profile" href="/account?tab=profile" route />
          <MenuLink icon={<Settings />} title="Account Settings" subtitle="Email, notifications, data & close account" href="/account?tab=settings" route />
          <MenuLink icon={<Wallet />} title="Wallet" subtitle="Statement, transactions & receipts" href="/account?tab=wallet" route />
          <MenuLink icon={<ShieldCheck />} title="Security" subtitle="Password, Google, 2FA, devices" href="/account?tab=security" route />
          <MenuLink icon={<Headphones />} title="Help & Support" subtitle="Contact our support team" href="/help-support" route />
          <MenuLink icon={<CircleHelp />} title="Terms & Store Guide" subtitle="Payment terms and policies" href="/refund-policy" route last />
        </nav>

        <div className="mt-8 space-y-5">
          <Button variant="outline" className="h-12 w-full rounded-2xl border-destructive/40 text-destructive hover:bg-destructive/10" onClick={() => void logout()}><LogOut /> Log out</Button>
          <Link to="/refund-policy" className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground hover:text-primary"><CheckCircle2 className="h-4 w-4" /> I accept the Terms & Conditions of payment</Link>
        </div>
        </>)}
      </main>
      <TopUpModal open={topUpOpen} onOpenChange={setTopUpOpen} />
    </div>
  );
};

const SectionTitle = ({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) => <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">{icon}</span><div><h2 className="font-bold text-foreground">{title}</h2><p className="text-xs text-muted-foreground">{subtitle}</p></div></div>;
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => <div className="space-y-2"><Label>{label}</Label>{children}</div>;
const MenuLink = ({ icon, title, subtitle, href, route = false, last = false }: { icon: React.ReactNode; title: string; subtitle: string; href: string; route?: boolean; last?: boolean }) => {
  const content = <><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">{icon}</span><span className="min-w-0 flex-1"><span className="block font-semibold text-foreground">{title}</span><span className="block truncate text-xs text-muted-foreground">{subtitle}</span></span><ChevronRight className="h-5 w-5 text-muted-foreground" /></>;
  const className = `flex items-center gap-3 p-4 transition-colors hover:bg-primary/5 ${last ? "" : "border-b border-border/20"}`;
  return route ? <Link to={href} className={className}>{content}</Link> : <a href={href} className={className}>{content}</a>;
};

export default Account;