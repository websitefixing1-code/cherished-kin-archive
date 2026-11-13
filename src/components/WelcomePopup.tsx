import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PackageSearch, Smartphone, ShieldCheck, X, Rocket, Gamepad2, Sparkle } from "lucide-react";
import { BrandLockup } from "@/components/BrandLockup";

const SEEN_KEY = "baba_welcome_seen";

const benefits = [
  {
    icon: PackageSearch,
    title: "Easy & Fast Ordering",
    body: (
      <>
        Browse every product, place an order in seconds and{" "}
        <strong className="font-semibold text-primary">track it live</strong> from your{" "}
        <strong className="font-semibold text-primary">dashboard</strong>.
      </>
    ),
  },
  {
    icon: Smartphone,
    title: "Better Mobile Experience",
    body: (
      <>
        <strong className="font-semibold text-primary">Install our app</strong> and manage all your
        top-ups from one clean screen, right on your home screen.
      </>
    ),
  },
  {
    icon: ShieldCheck,
    title: "Secure & Trusted Service",
    body: (
      <>
        <strong className="font-semibold text-primary">Secure payments</strong>, protected privacy
        and genuine delivery — trusted by gamers across Nepal.
      </>
    ),
  },
];

export const WelcomePopup = () => {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "true";
    } catch {}
    if (seen) return;
    const t = setTimeout(() => {
      setMounted(true);
      requestAnimationFrame(() => setOpen(true));
    }, 900);
    return () => clearTimeout(t);
  }, []);

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(SEEN_KEY, "true");
    } catch {}
    setTimeout(() => setMounted(false), 260);
  };

  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [mounted]);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9998] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Baba Gaming"
    >
      {/* Backdrop */}
      <div
        onClick={close}
        className={`absolute inset-0 bg-[hsl(224_71%_2%/0.82)] backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Card */}
      <div
        className={`relative w-full max-w-lg max-h-[92dvh] overflow-y-auto scrollbar-hide rounded-2xl border border-primary/25 bg-gradient-to-b from-[hsl(var(--surface-outer-from))] to-[hsl(var(--surface-outer-to))] shadow-[0_30px_80px_-40px_hsl(224_71%_2%)] transition-all duration-500 ease-out ${
          open ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-2"
        }`}
      >
        {/* Ambient top light */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(60%_100%_at_50%_0%,hsl(var(--brand-blue)/0.22),transparent_72%)]" />
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

        {/* Header */}
        <div className="relative px-5 pt-6 pb-5 sm:px-8 sm:pt-8">
          <div className="flex items-start justify-between gap-3">
            <BrandLockup size="h-11 w-11" textClassName="text-xl" />
            <button
              onClick={close}
              aria-label="Close welcome message"
              className="grid h-9 w-9 place-items-center rounded-full border border-primary/20 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="font-display text-[11px] uppercase tracking-[0.32em] text-primary">
                Welcome To
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold leading-[1.05] text-transparent bg-clip-text bg-gradient-to-br from-[hsl(var(--cta-from))] via-[hsl(var(--cta-via))] to-[hsl(var(--cta-to))]">
                BABA GAMING
                <span className="block text-foreground/90 text-lg sm:text-2xl tracking-[0.18em] mt-1">
                  STORE
                </span>
              </h2>
            </div>
            <Rocket
              className="h-14 w-14 sm:h-20 sm:w-20 shrink-0 text-primary/70 -rotate-12"
              strokeWidth={1.2}
            />
          </div>
        </div>

        {/* Benefits */}
        <div className="relative divide-y divide-primary/10 border-y border-primary/10">
          {benefits.map(({ icon: Icon, title, body }, i) => (
            <div key={title} className="flex items-start gap-4 px-5 py-4 sm:px-8 sm:py-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-primary/30 bg-[hsl(var(--surface-inner))]">
                <Icon className="h-5 w-5 text-primary" strokeWidth={1.7} />
              </span>
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-semibold text-foreground">
                  <span className="text-primary mr-1.5">{i + 1}.</span>
                  {title}
                </p>
                <p className="mt-1 text-[13px] sm:text-sm leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="relative px-5 py-6 sm:px-8">
          <button
            onClick={close}
            className="btn-cta glow-priority flex w-full items-center justify-center gap-3 rounded-full px-6 py-3.5 text-sm sm:text-base font-bold"
          >
            <X className="h-4 w-4" />
            <span className="h-4 w-px bg-[hsl(224_71%_6%/0.4)]" />
            Close Now
          </button>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Sparkle className="h-3.5 w-3.5 text-primary" /> Explore More
            </span>
            <span className="text-primary/40">•</span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Better Experience
            </span>
            <span className="text-primary/40">•</span>
            <span className="flex items-center gap-1.5">
              <Gamepad2 className="h-3.5 w-3.5 text-primary" /> Baba Gaming Store
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
