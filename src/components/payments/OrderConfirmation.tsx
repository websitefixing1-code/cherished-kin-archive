import { useState } from "react";
import { Check, Copy, Home, Receipt, ShieldCheck, Wallet, Package, Clock, CalendarDays, Hash, BellRing, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface OrderConfirmationProps {
  orderId: string;
  paymentId: string;
  reference: string | null;
  purpose: "topup" | "product" | "mlbb" | string;
  product: string;
  packageName: string;
  playerUid?: string | null;
  amount: number;
  paidAt: string;
  onViewOrder: () => void;
  onHome: () => void;
  onDashboard: () => void;
}

const CopyValue = ({ value }: { value: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label="Copy"
      onClick={() => {
        void navigator.clipboard?.writeText(value);
        setCopied(true);
        toast.success("Copied");
        window.setTimeout(() => setCopied(false), 1500);
      }}
      className="ml-2 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
};

const Detail = ({ icon: Icon, label, value, copy, mono }: { icon: typeof Hash; label: string; value: string; copy?: boolean; mono?: boolean }) => (
  <div className="flex items-center gap-3 border-b border-primary/10 px-4 py-3 last:border-b-0 sm:px-5">
    <Icon className="h-4 w-4 shrink-0 text-primary/80" />
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className={cn("ml-auto flex min-w-0 items-center text-right text-sm font-semibold text-foreground", mono && "font-mono text-[13px]")}>
      <span className="truncate">{value}</span>
      {copy && value !== "—" && <CopyValue value={value} />}
    </span>
  </div>
);

export const OrderConfirmation = (p: OrderConfirmationProps) => {
  const isTopup = p.purpose === "topup";
  const delivery = isTopup
    ? { label: "Credits added", note: `Rs ${p.amount.toLocaleString()} is now in your wallet.` }
    : p.purpose === "mlbb"
      ? { label: "Sent for delivery", note: "Diamonds usually arrive within a few minutes." }
      : { label: "Order submitted", note: "Our team is delivering your order now." };
  const date = new Date(p.paidAt);

  const steps = isTopup
    ? ["Your wallet balance has been updated.", "Use your credits on any product for instant checkout.", "Find this receipt anytime in your dashboard."]
    : ["We're delivering your order to the account you entered.", "You'll get a notification when it's completed.", "Track progress anytime from your order history."];

  return (
    <div className="w-full">
      {/* Hero */}
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" style={{ animationDuration: "2.4s", animationIterationCount: 2 }} />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary shadow-lg shadow-primary/30">
            <svg className="h-10 w-10" viewBox="0 0 24 24" fill="none">
              <path d="M5.5 12.5L10 17L18.5 7.5" stroke="hsl(var(--primary-foreground))" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="anim-check-stroke" />
            </svg>
          </div>
        </div>
        <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <ShieldCheck className="h-3.5 w-3.5" /> Payment verified
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {isTopup ? "Top-up successful!" : "Order confirmed!"}
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Thank you — your payment of <span className="font-semibold text-foreground">Rs {p.amount.toLocaleString()}</span> was received and confirmed.
        </p>
      </div>

      <div className="mt-7 grid gap-4 md:grid-cols-5">
        {/* Receipt */}
        <div className="overflow-hidden rounded-3xl border border-primary/25 bg-card/90 shadow-inner md:col-span-3">
          <div className="flex items-center justify-between border-b border-primary/15 bg-primary/5 px-4 py-3 sm:px-5">
            <span className="flex items-center gap-2 text-sm font-bold text-foreground"><Receipt className="h-4 w-4 text-primary" /> Receipt</span>
            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-primary">Paid</span>
          </div>
          <Detail icon={Hash} label="Order ID" value={p.orderId} copy mono />
          <Detail icon={Package} label="Product" value={p.product} />
          {p.packageName !== p.product && <Detail icon={Package} label="Package" value={p.packageName} />}
          {p.playerUid && <Detail icon={Hash} label="Player ID" value={p.playerUid} mono />}
          <Detail icon={CalendarDays} label="Date & time" value={date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} />
          <Detail icon={Hash} label="Payment ID" value={p.paymentId} copy mono />
          {p.reference && <Detail icon={Hash} label="Transaction ref." value={p.reference} copy mono />}
          <div className="flex items-center justify-between bg-primary/5 px-4 py-4 sm:px-5">
            <span className="text-sm font-semibold text-muted-foreground">Amount paid</span>
            <span className="text-xl font-bold text-primary tabular-nums">Rs {p.amount.toLocaleString()}</span>
          </div>
        </div>

        {/* Status + next steps */}
        <div className="flex flex-col gap-4 md:col-span-2">
          <div className="rounded-3xl border border-primary/25 bg-card/90 p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</p>
            <div className="mt-3 space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary"><Check className="h-4 w-4" /></div>
                <div><p className="text-sm font-bold text-foreground">Payment successful</p><p className="text-xs text-muted-foreground">Confirmed by the payment provider</p></div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  {isTopup ? <Wallet className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                </div>
                <div><p className="text-sm font-bold text-foreground">{delivery.label}</p><p className="text-xs text-muted-foreground">{delivery.note}</p></div>
              </div>
            </div>
          </div>

          <div className="flex-1 rounded-3xl border border-primary/25 bg-card/90 p-4 sm:p-5">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><BellRing className="h-3.5 w-3.5" /> What happens next</p>
            <ol className="mt-3 space-y-2.5">
              {steps.map((s, i) => (
                <li key={s} className="flex gap-3 text-sm text-foreground/90">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-primary/40 text-[11px] font-bold text-primary">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
        <Button onClick={p.onViewOrder} className="btn-cta h-12 rounded-2xl font-bold sm:col-span-1">
          <Receipt className="mr-2 h-4 w-4" /> View order details
        </Button>
        <Button variant="outline" onClick={p.onDashboard} className="h-12 rounded-2xl font-semibold">
          <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
        </Button>
        <Button variant="outline" onClick={p.onHome} className="h-12 rounded-2xl font-semibold">
          <Home className="mr-2 h-4 w-4" /> Back to home
        </Button>
      </div>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Secured and verified on our servers. Need help? Share your Order ID with support.
      </p>
    </div>
  );
};
