import { useState, useRef } from "react";
import { Facebook, MessageCircle } from "lucide-react";
import { Link, useNavigate } from "@/lib/router-compat";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { toast } from "sonner";
import downloadIcon from "@/assets/download-icon-new.png";
import { TikTokIcon } from "@/components/icons/TikTokIcon";
import { BrandLockup } from "@/components/BrandLockup";
import { WHATSAPP_LINK, FACEBOOK_LINK, TIKTOK_LINK } from "@/config/brand";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const quickLinks = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Digital Store" },
  { to: "/dashboard", label: "Track Order" },
  { to: "/support", label: "Customer Feedback" },
  { to: "/contact", label: "Contact Support" },
];

const policyLinks = [
  { to: "/refund-policy", label: "Terms of Service" },
  { to: "/coupon-policy", label: "Coupon Policy" },
  { to: "/refund-policy", label: "Refund Policy" },
];

const socials = [
  {
    href: TIKTOK_LINK,
    label: "TikTok",
    Icon: TikTokIcon,
  },
  { href: FACEBOOK_LINK, label: "Facebook", Icon: Facebook },
  { href: WHATSAPP_LINK, label: "WhatsApp", Icon: MessageCircle },
];

const payments = ["eSewa", "Khalti", "FonePay"];

export const Footer = () => {
  const navigate = useNavigate();
  const clicksRef = useRef<number[]>([]);
  const { isInstallable, promptInstall, isIOS, isInstalled, isLoading } = usePWAInstall();
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  const handleSecretAdminClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const now = Date.now();
    // Keep clicks from the last 2000ms (2 seconds)
    const recentClicks = clicksRef.current.filter((time) => now - time <= 2000);
    recentClicks.push(now);
    clicksRef.current = recentClicks;

    if (recentClicks.length >= 4) {
      clicksRef.current = [];
      try {
        navigate("/admin-login");
      } catch {
        window.location.href = "/admin-login";
      }
    }
  };

  const handleInstallClick = async () => {
    if (isInstalled) {
      toast.success("App is already installed! 📱", {
        description: "Check your home screen for BABA GAMING",
      });
      return;
    }
    if (isIOS) {
      setShowIOSInstructions(true);
      return;
    }
    if (isInstallable) {
      const result = await promptInstall();
      if (result === "accepted") {
        toast.success("Installing BABA GAMING! 🎉", {
          description: "App will appear on your home screen",
        });
      } else if (result === "dismissed") {
        toast.info("Installation cancelled");
      }
    }
  };

  const showDownloadOption = isIOS || isInstallable || isInstalled;

  return (
    <>
      <footer className="relative border-t border-primary/10 bg-[hsl(var(--footer-bg))] pt-12 pb-10 md:pt-16">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(50%_100%_at_50%_0%,hsl(var(--brand-blue)/0.08),transparent_72%)]" />

        <div className="container relative mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {/* Brand */}
            <div className="lg:pr-6">
              <div className="flex items-center gap-3">
                <BrandLockup size="h-10 w-10" textClassName="text-lg" />
                {showDownloadOption && (
                  <button
                    onClick={handleInstallClick}
                    disabled={isLoading}
                    className="grid h-9 w-9 place-items-center rounded-full border border-primary/20 transition-colors hover:border-primary/50 disabled:opacity-50"
                    aria-label="Install BABA GAMING app"
                    title={isInstalled ? "App installed" : "Install BABA GAMING app"}
                  >
                    <img src={downloadIcon} alt="" className="h-5 w-5 object-contain" />
                  </button>
                )}
              </div>

              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[hsl(var(--footer-text))]">
                BABA Gaming Store — fast, secure and reliable game top-ups and digital
                subscriptions, trusted by gamers all over Nepal.
              </p>

              <div className="mt-5 flex items-center gap-3">
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid h-10 w-10 place-items-center rounded-xl border border-primary/15 bg-[hsl(var(--surface-inner))] text-[hsl(var(--footer-text))] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/45 hover:text-primary"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick links */}
            <nav aria-label="Quick links">
              <h3 className="text-sm font-bold text-foreground">Quick Links</h3>
              <ul className="mt-4 space-y-3">
                {quickLinks.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="text-sm text-[hsl(var(--footer-text))] transition-colors hover:text-primary"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Policies */}
            <nav aria-label="Policies">
              <h3 className="text-sm font-bold text-foreground">Policies</h3>
              <ul className="mt-4 space-y-3">
                {policyLinks.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="text-sm text-[hsl(var(--footer-text))] transition-colors hover:text-primary"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Payments */}
            <div>
              <h3 className="text-sm font-bold text-foreground">Trusted Payments</h3>
              <p className="mt-4 text-sm leading-relaxed text-[hsl(var(--footer-text))]">
                We accept instant local payments via secure partners:
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {payments.map((p) => (
                  <span
                    key={p}
                    className="rounded-full border border-primary/15 bg-[hsl(var(--surface-inner))] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--footer-text))]"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div className="mt-12 border-t border-primary/10 pt-6">
            <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
              <p className="text-xs text-[hsl(var(--footer-muted))]">
                ©{" "}
                <span
                  onClick={handleSecretAdminClick}
                  className="inline-block cursor-default select-none transition-colors hover:text-[hsl(var(--footer-text))]"
                  role="button"
                  tabIndex={-1}
                  aria-label="2026"
                >
                  2026
                </span>{" "}
                BABA Gaming. All rights reserved.
              </p>
              <p className="text-xs text-[hsl(var(--footer-muted))]">
                Built for Nepal's gaming community ·{" "}
                <a
                  href="https://aiagentra.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-primary"
                >
                  aiagentra.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </footer>

      <AlertDialog open={showIOSInstructions} onOpenChange={setShowIOSInstructions}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">Install BABA GAMING on iOS</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3 text-left">
              <p className="font-semibold">To install this app on your iPhone or iPad:</p>
              <ol className="ml-2 list-inside list-decimal space-y-2">
                <li>Tap the <strong>Share</strong> button at the bottom of Safari</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong></li>
                <li>Tap <strong>Add</strong> to confirm</li>
              </ol>
              <p className="mt-4 text-sm">The BABA GAMING icon will appear on your home screen!</p>
            </AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
