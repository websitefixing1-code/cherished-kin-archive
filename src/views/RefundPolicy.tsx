import { useState, useEffect, useMemo } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Link } from "@/lib/router-compat";
import { toast } from "sonner";
import {
  ShieldCheck,
  FileText,
  ArrowUp,
  Search,
  Copy,
  Check,
  Printer,
  Share2,
  AlertTriangle,
  UserCheck,
  CreditCard,
  AlertOctagon,
  Gamepad2,
  Coins,
  Tag,
  ShieldAlert,
  Clock,
  Ban,
  Server,
  Building2,
  Scale,
  Gavel,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  ExternalLink,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { WHATSAPP_LINK, SUPPORT_EMAIL } from "@/config/brand";

interface SectionItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  icon: typeof UserCheck;
  highlight?: boolean;
  warning?: boolean;
  content: {
    summary: string;
    paragraphs?: string[];
    rules?: string[];
    callout?: {
      title: string;
      text: string;
    };
  };
}

const SECTIONS: SectionItem[] = [
  {
    id: "account-eligibility",
    number: "01",
    title: "Account & Eligibility",
    shortTitle: "Account & Eligibility",
    icon: UserCheck,
    content: {
      summary:
        "Every customer must register and maintain an authenticated personal account to access wallet credits, track orders, or purchase digital top-up packages.",
      paragraphs: [
        "Users are solely responsible for preserving the confidentiality and safety of their login credentials, passwords, and two-factor recovery keys.",
        "Any order placed, credit transferred, or action executed under your verified account credentials will be deemed your legal responsibility.",
        "Accounts are strictly individual and non-transferable. You may not lease, sell, or share account credentials with third parties.",
      ],
      rules: [
        "You must be at least 13 years of age (or have explicit parental/guardian consent) to register.",
        "Provide legitimate, reachable email addresses to ensure prompt receipt of vouchers and order status updates.",
        "Notify customer support immediately if you suspect unauthorized access to your account.",
      ],
    },
  },
  {
    id: "payment-verification",
    number: "02",
    title: "Payment & Credit Verification",
    shortTitle: "Payment Verification",
    icon: CreditCard,
    content: {
      summary:
        "To safeguard transactions against fraudulent reversals, all manual wallet top-ups and QR payments undergo direct operator verification.",
      paragraphs: [
        "Verification times typically range between 5 to 30 minutes during standard operating hours (08:00 – 23:00 NPT). Off-peak transactions are processed in the next available verification cycle.",
        "When transferring via eSewa, Khalti, or FonePay, payment remarks MUST explicitly state your website username and transaction reference ID.",
        "Credits will be credited to your internal store wallet only after successful fund settlement and verification by our finance operators.",
      ],
      callout: {
        title: "Important Payment Remarks Requirement",
        text: "Submissions with blank, incorrect, or altered transaction screenshots, or remarks missing your registered username, may face significant delays or automatic rejection.",
      },
    },
  },
  {
    id: "incorrect-payment-chargeback",
    number: "03",
    title: "Incorrect Payment & Chargeback",
    shortTitle: "Incorrect Payment & Disputes",
    icon: AlertOctagon,
    warning: true,
    content: {
      summary:
        "Baba Gaming Store operates under automated and human reconciliation. Erroneous external transfers or unauthorized chargebacks carry strict liabilities.",
      paragraphs: [
        "If a user dispatches payment to an outdated account QR, an unintended third-party recipient, transfers an incorrect sum, or omits mandatory reference details, Baba Gaming Store is not responsible for the resultant loss.",
        "Initiating an unauthorized bank dispute, payment reversal, or chargeback without prior consultation with our support staff constitutes a violation of service terms.",
      ],
      rules: [
        "Accounts linked to active chargebacks or reversals will be instantly suspended pending audit.",
        "All remaining wallet credits and pending digital orders will be frozen during dispute investigation.",
        "Permanent account bans and blacklisting across our payment gateway network may be imposed.",
      ],
    },
  },
  {
    id: "user-data-responsibility",
    number: "04",
    title: "User Data & Game ID Responsibility",
    shortTitle: "Game ID & Player Data",
    icon: Gamepad2,
    content: {
      summary:
        "The accuracy of digital deliveries depends directly on the player credentials supplied at checkout.",
      paragraphs: [
        "Users are strictly required to double-check their Game ID, Player UID, Server ID, Zone ID, and Region before confirming any top-up order.",
        "Baba Gaming Store assumes zero liability for deliveries dispatched to incorrect accounts due to customer typos or mistaken identifiers.",
        "Because top-up packages are permanently credited to game servers in real time, fulfilled orders cannot be reversed, retrieved, or re-transferred.",
      ],
      rules: [
        "Always cross-reference your in-game profile nickname against the auto-verified Ign checker when available.",
        "For subscription services (Netflix, ChatGPT, Prime), ensure your designated contact email or phone number is actively accessible.",
      ],
    },
  },
  {
    id: "credit-usage-policy",
    number: "05",
    title: "Credit Usage Policy",
    shortTitle: "Credit Usage",
    icon: Coins,
    content: {
      summary:
        "Internal wallet balance represents digital prepaid store credits specifically designated for Baba Gaming Store catalog purchases.",
      paragraphs: [
        "Store credits hold zero cash surrender value and are not redeemable for fiat currency or bank transfers.",
        "Credits cannot be transferred between separate customer accounts, gifted externally, or traded on secondary marketplaces.",
        "Promotional bonus credits or milestone cashback rewards may carry expiration windows and specific category restrictions as detailed in our Coupon Policy.",
      ],
    },
  },
  {
    id: "pricing-availability",
    number: "06",
    title: "Pricing & Product Availability",
    shortTitle: "Pricing & Availability",
    icon: Tag,
    content: {
      summary:
        "Prices for in-game currencies and digital subscriptions are dynamically calibrated based on publisher exchange rates and supplier availability.",
      paragraphs: [
        "Baba Gaming Store reserves the right to modify prices, packages, and seasonal discount structures without prior individual notice.",
        "In the rare event of a typographical pricing glitch or publisher system outage, Baba Gaming Store reserves the right to cancel affected orders with a full credit refund to the user's store wallet.",
      ],
    },
  },
  {
    id: "no-refund-policy",
    number: "07",
    title: "No Refund & No Cancellation Policy",
    shortTitle: "Refund & Cancellation Policy",
    icon: ShieldAlert,
    highlight: true,
    warning: true,
    content: {
      summary:
        "Due to the immediate, irreversible nature of digital in-game top-ups and voucher codes, all purchases and credit top-ups are strictly final.",
      paragraphs: [
        "Once a digital top-up has been dispatched to a publisher API or a voucher pin has been revealed, the order cannot be cancelled, modified, or refunded.",
        "Wallet top-up payments cannot be refunded once funds have been verified and store credits credited to your account balance.",
        "Refund exceptions are reviewed solely in rare technical failure scenarios where our systems fail to deliver the purchased goods within 48 hours and publisher delivery cannot be fulfilled.",
      ],
      callout: {
        title: "Strict Finality of Sale Notice",
        text: "Please inspect your cart items, quantities, and player IDs with total precision prior to completing checkout. We cannot process refunds for change-of-mind, duplicate orders placed in error, or incorrect Game ID entries.",
      },
    },
  },
  {
    id: "order-processing-delivery",
    number: "08",
    title: "Order Processing & Delivery Timelines",
    shortTitle: "Delivery & Timelines",
    icon: Clock,
    content: {
      summary:
        "We pride ourselves on rapid fulfillment, with standard orders typically delivered within minutes.",
      paragraphs: [
        "Standard digital vouchers and direct server top-ups are fulfilled within 5 to 30 minutes during normal operating hours.",
        "Delivery schedules may occasionally be prolonged by publisher server maintenance (e.g. weekly Garena or Moonton patch downtimes), heavy queue congestion, or bank gateway delays.",
        "Custom design orders (banners, logos, thumbnails) adhere to bespoke delivery schedules agreed upon during checkout consultation.",
      ],
      rules: [
        "Check your order status anytime on your personal dashboard at /dashboard.",
        "If an order remains pending past 45 minutes during operating hours, contact our live WhatsApp support team with your order ID.",
      ],
    },
  },
  {
    id: "fraud-abuse-misuse",
    number: "09",
    title: "Fraud, Abuse & Misuse",
    shortTitle: "Anti-Fraud & Zero Tolerance",
    icon: Ban,
    warning: true,
    content: {
      summary:
        "Baba Gaming Store maintains zero tolerance toward illicit activities, system exploitation, and fraudulent payment manipulations.",
      paragraphs: [
        "Any attempt to exploit pricing glitches, forge payment transaction slips, deploy automated scripts/bots, or execute unauthorized account takeovers will trigger instant preventative countermeasures.",
      ],
      rules: [
        "Immediate and permanent termination of the perpetrator's account and registered hardware.",
        "Irrevocable forfeiture of all accumulated wallet credits, pending orders, and promotional vouchers.",
        "Submission of fraudulent transaction logs and IP metadata to relevant payment operators and cybercrime authorities.",
      ],
    },
  },
  {
    id: "service-availability",
    number: "10",
    title: "Service Availability & Maintenance",
    shortTitle: "Service Availability",
    icon: Server,
    content: {
      summary:
        "While we target 99.9% platform availability, temporary disruptions may occur for upgrades and security hardening.",
      paragraphs: [
        "Baba Gaming Store reserves the right to suspend or restrict platform access temporarily for routine server maintenance, security patches, or emergency infrastructure upgrades.",
        "We are not liable for incidental losses, game event expirations, or missed in-game promotional windows resulting from unexpected downtime or third-party network interruptions.",
      ],
    },
  },
  {
    id: "third-party-publishers",
    number: "11",
    title: "Third-Party Services & Game Publishers",
    shortTitle: "Third-Party Publishers",
    icon: Building2,
    content: {
      summary:
        "Baba Gaming Store is an independent digital retailer and service facilitator.",
      paragraphs: [
        "Unless explicitly denoted, Baba Gaming Store is not directly affiliated with, sponsored by, or endorsed by game publishers including Garena, Moonton, Tencent, Krafton, Roblox Corporation, Epic Games, or Supercell.",
        "All trademarks, logos, registered titles, and character artwork remain the exclusive intellectual property of their respective copyright owners.",
        "We bear no responsibility for independent policy shifts, developer account resets, server bans, or publisher disciplinary penalties imposed on player accounts.",
      ],
    },
  },
  {
    id: "limitation-liability",
    number: "12",
    title: "Limitation of Liability",
    shortTitle: "Limitation of Liability",
    icon: Scale,
    content: {
      summary:
        "Our liabilities are strictly capped to the purchase price paid for the specific digital order under dispute.",
      paragraphs: [
        "To the maximum threshold permitted by applicable governing law, Baba Gaming Store, its directors, operators, and affiliates shall not be liable for punitive, indirect, incidental, or consequential damages.",
        "This includes, without limitation, loss of game accounts, player ranks, in-game assets, lost profits, or data corruption resulting from the use or inability to use our services.",
      ],
    },
  },
  {
    id: "policy-updates",
    number: "13",
    title: "Policy Updates & Modifications",
    shortTitle: "Updates & Amendments",
    icon: FileText,
    content: {
      summary:
        "Terms are periodically updated to reflect regulatory updates, security standards, and catalog expansions.",
      paragraphs: [
        "Baba Gaming Store reserves the right to revise, update, or replace any portion of these Terms & Conditions at its discretion.",
        "Substantive changes will be indicated via the 'Last Updated' date at the top of this documentation.",
        "Your continued navigation of the site or placement of orders following the posting of modifications constitutes full acceptance of the revised policies.",
      ],
    },
  },
  {
    id: "governing-authority",
    number: "14",
    title: "Governing Authority & Dispute Resolution",
    shortTitle: "Governing Law & Disputes",
    icon: Gavel,
    content: {
      summary:
        "Any formal legal questions or dispute claims are resolved through commercial guidelines and informal mediation.",
      paragraphs: [
        "These terms are governed by and construed in conformity with applicable local commercial laws and online trade conventions.",
        "In the event of any grievance or dispute, both parties commit to pursuing good-faith informal mediation with our senior support team before initiating administrative or judicial claims.",
      ],
    },
  },
  {
    id: "acceptance-terms",
    number: "15",
    title: "Acceptance of Terms",
    shortTitle: "Acceptance of Terms",
    icon: CheckCircle2,
    highlight: true,
    content: {
      summary:
        "Your relationship with Baba Gaming Store is governed by mutual respect, compliance, and transparent terms.",
      paragraphs: [
        "By registering an account, depositing funds, purchasing store credits, or completing a game top-up order, you certify that you have thoroughly read, comprehended, and unconditionally agreed to all provisions within this document.",
        "If you do not agree with any clause set forth in these Terms & Conditions, please discontinue your access to the platform immediately.",
      ],
    },
  },
];

const EXECUTIVE_HIGHLIGHTS = [
  {
    title: "Instant Digital Delivery",
    desc: "Vouchers & diamonds delivered to your Player ID within 5–30 minutes.",
    icon: Gamepad2,
  },
  {
    title: "Verified Human Processing",
    desc: "Payments matched strictly via reference remarks to protect your balance.",
    icon: ShieldCheck,
  },
  {
    title: "Strict No-Refund Standard",
    desc: "Consumed digital top-ups and revealed PIN codes are permanent & final.",
    icon: AlertTriangle,
  },
  {
    title: "Zero-Tolerance Fair Play",
    desc: "Prohibits chargebacks, fake receipts, and system exploits.",
    icon: Ban,
  },
];

export const RefundPolicy = () => {
  const [activeSection, setActiveSection] = useState<string>("account-eligibility");
  const [searchQuery, setSearchQuery] = useState("");
  const [hasAgreed, setHasAgreed] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("termsAccepted") === "true";
    }
    return false;
  });
  const [readProgress, setReadProgress] = useState(0);

  // Filter sections by search query
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return SECTIONS;
    const q = searchQuery.toLowerCase();
    return SECTIONS.filter(
      (sec) =>
        sec.title.toLowerCase().includes(q) ||
        sec.shortTitle.toLowerCase().includes(q) ||
        sec.content.summary.toLowerCase().includes(q) ||
        sec.content.paragraphs?.some((p) => p.toLowerCase().includes(q)) ||
        sec.content.rules?.some((r) => r.toLowerCase().includes(q)) ||
        sec.content.callout?.text.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Track active section and scroll progress
  useEffect(() => {
    const handleScroll = () => {
      // Calculate overall page read progress
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(100, Math.max(0, Math.round((window.scrollY / totalHeight) * 100)));
        setReadProgress(progress);
      }

      // Track active section
      const sectionElements = SECTIONS.map((sec) => document.getElementById(sec.id));
      const scrollPosition = window.scrollY + 200;

      for (let i = sectionElements.length - 1; i >= 0; i--) {
        const el = sectionElements[i];
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(SECTIONS[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    const url = typeof window !== "undefined" ? window.location.href : "https://babagamingstore.com/refund-policy";
    navigator.clipboard.writeText(url);
    toast.success("Page link copied to clipboard");
  };

  const handleCopySectionLink = (id: string, title: string) => {
    const url = `${window.location.origin}/refund-policy#${id}`;
    navigator.clipboard.writeText(url);
    toast.success(`Copied link to: ${title}`);
  };

  const handleToggleAgree = () => {
    const next = !hasAgreed;
    setHasAgreed(next);
    localStorage.setItem("termsAccepted", next ? "true" : "false");
    if (next) {
      toast.success("Terms & Conditions accepted", {
        description: "Your acknowledgement has been logged for this browser session.",
      });
    } else {
      toast.info("Terms acceptance removed");
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      <Header />

      {/* Reading Progress Bar (Fixed Top) */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-primary/10">
        <div
          className="h-full bg-gradient-to-r from-primary via-secondary to-primary transition-all duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* Hero Section */}
      <section className="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden border-b border-primary/10">
        {/* Subtle Ambient Radial Backdrops */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-primary/10 via-secondary/5 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute -top-32 right-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-4xl mx-auto">
            {/* Breadcrumb & Unboxed Metadata */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-6 font-medium">
              <Link to="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <ChevronRight className="h-3 w-3 text-muted-foreground/60" />
              <span className="text-foreground">Terms & Conditions</span>
              <span className="text-muted-foreground/40">·</span>
              <span className="text-primary font-mono">v2.4</span>
              <span className="text-muted-foreground/40">·</span>
              <span>Effective March 2026</span>
              <span className="text-muted-foreground/40">·</span>
              <span>6 min read</span>
            </div>

            {/* Title & Tagline */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground mb-4">
              Terms & Conditions
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed mb-8">
              Transparent, fair guidelines governing user accounts, manual payment verification,
              wallet credits, digital deliveries, and our strict non-refundable store policies.
            </p>

            {/* Quick Actions Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 border-t border-primary/10">
              {/* Instant Search Bar */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search clauses (e.g. refund, chargeback, credits)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-[#0A1224] border border-primary/20 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Utility Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-primary/20 bg-[#0A1224] text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors active:scale-95"
                  title="Print or Save as PDF"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print</span>
                </button>

                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-primary/20 bg-[#0A1224] text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors active:scale-95"
                  title="Copy Document Link"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>

                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-primary/20 bg-[#0A1224] text-primary hover:border-primary/50 transition-colors active:scale-95"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Support</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Executive Highlights (4 Core Tenets) */}
      <section className="py-10 bg-[#080F1F]/60 border-b border-primary/10">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Core Summary
                </p>
                <h2 className="text-lg font-bold text-foreground">Key Terms at a Glance</h2>
              </div>
              <span className="text-xs text-muted-foreground hidden sm:inline-block">
                Always review full clauses below
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {EXECUTIVE_HIGHLIGHTS.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-primary/15 bg-[#0A1224]/80 backdrop-blur-sm hover:border-primary/40 transition-all group"
                  >
                    <div className="flex items-center gap-3 mb-2.5">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:scale-105 transition-transform">
                        <IconComponent className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout with Sticky Sidebar */}
      <main className="py-12 md:py-16">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Desktop Sticky Table of Contents (Left Column) */}
            <aside className="hidden lg:block lg:col-span-4 xl:col-span-4">
              <div className="sticky top-24 space-y-6">
                <div className="p-5 rounded-2xl border border-primary/15 bg-[#0A1224]/90 backdrop-blur-md">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-primary/10">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                        Table of Contents
                      </span>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">
                      {readProgress}% read
                    </span>
                  </div>

                  <nav className="space-y-1 max-h-[calc(100vh-280px)] overflow-y-auto pr-1 text-xs">
                    {SECTIONS.map((sec) => {
                      const isActive = activeSection === sec.id;
                      return (
                        <button
                          key={sec.id}
                          onClick={() => scrollToSection(sec.id)}
                          className={`w-full flex items-center justify-between text-left py-2 px-2.5 rounded-lg transition-all ${
                            isActive
                              ? "bg-primary/15 text-primary font-semibold border-l-2 border-primary"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                          }`}
                        >
                          <span className="truncate pr-2">
                            <span className="font-mono text-muted-foreground/60 mr-2">
                              {sec.number}
                            </span>
                            {sec.shortTitle}
                          </span>
                          {sec.warning && (
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                {/* Need Help Card */}
                <div className="p-5 rounded-2xl border border-primary/15 bg-gradient-to-br from-[#0A1224] to-[#080F1F] text-xs">
                  <h4 className="font-semibold text-foreground mb-1">Questions About Our Terms?</h4>
                  <p className="text-muted-foreground mb-4">
                    Our compliance and customer support team is available 7 days a week to clarify policies.
                  </p>
                  <div className="flex flex-col gap-2">
                    <a
                      href={WHATSAPP_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-primary/10 border border-primary/20 text-primary font-medium hover:bg-primary/20 transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Chat on WhatsApp</span>
                    </a>
                    <Link
                      to="/contact"
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-primary/10 text-muted-foreground hover:text-foreground hover:bg-muted/20 transition-colors"
                    >
                      <span>Submit In-App Ticket</span>
                    </Link>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Terms Sections Column */}
            <div className="lg:col-span-8 xl:col-span-8 space-y-8">
              {/* Search Active Notification */}
              {searchQuery && (
                <div className="flex items-center justify-between p-4 rounded-xl bg-primary/10 border border-primary/20 text-xs">
                  <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-primary" />
                    <span>
                      Found <strong>{filteredSections.length}</strong> matching section
                      {filteredSections.length === 1 ? "" : "s"} for "{searchQuery}"
                    </span>
                  </div>
                  <button
                    onClick={() => setSearchQuery("")}
                    className="text-primary hover:underline font-medium"
                  >
                    Reset Filter
                  </button>
                </div>
              )}

              {filteredSections.length === 0 && (
                <div className="text-center py-16 px-4 rounded-2xl border border-primary/10 bg-[#0A1224]">
                  <Search className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <h3 className="text-base font-bold text-foreground mb-1">No Matching Clauses Found</h3>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
                    Try searching for keywords like "refund", "chargeback", "verification", or "wallet".
                  </p>
                  <button
                    onClick={() => setSearchQuery("")}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-black hover:brightness-110 transition-all"
                  >
                    View All Sections
                  </button>
                </div>
              )}

              {/* Sections List */}
              {filteredSections.map((sec) => {
                const IconComponent = sec.icon;
                const isHighlighted = sec.highlight;
                const isWarning = sec.warning;

                return (
                  <article
                    key={sec.id}
                    id={sec.id}
                    className={`scroll-mt-28 relative rounded-2xl transition-all p-6 sm:p-8 ${
                      isHighlighted
                        ? "bg-gradient-to-b from-[#0e1932] to-[#0A1224] border-2 border-primary/40 shadow-xl shadow-primary/5"
                        : isWarning
                          ? "bg-[#0A1224] border border-amber-500/20 hover:border-amber-500/40"
                          : "bg-[#0A1224] border border-primary/15 hover:border-primary/30"
                    }`}
                  >
                    {/* Section Header */}
                    <div className="flex items-start justify-between gap-4 mb-5 pb-4 border-b border-primary/10">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`p-2.5 rounded-xl ${
                            isWarning
                              ? "bg-amber-500/10 text-amber-400"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground mb-0.5">
                            <span>SECTION {sec.number}</span>
                            {isWarning && (
                              <span className="text-amber-400 font-sans font-semibold">
                                · High Priority Notice
                              </span>
                            )}
                          </div>
                          <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                            {sec.title}
                          </h2>
                        </div>
                      </div>

                      {/* Deep Link Anchor Copy */}
                      <button
                        onClick={() => handleCopySectionLink(sec.id, sec.title)}
                        className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors shrink-0"
                        title="Copy direct link to this section"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Section Summary */}
                    <p className="text-sm font-medium text-foreground/90 leading-relaxed mb-4">
                      {sec.content.summary}
                    </p>

                    {/* Section Paragraphs */}
                    {sec.content.paragraphs && (
                      <div className="space-y-3 text-sm text-muted-foreground leading-relaxed mb-5">
                        {sec.content.paragraphs.map((p, pIdx) => (
                          <p key={pIdx}>{p}</p>
                        ))}
                      </div>
                    )}

                    {/* Mandatory Rules Bullets */}
                    {sec.content.rules && (
                      <div className="my-5 p-4 rounded-xl bg-[#080F1F]/80 border border-primary/10 space-y-2.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                          Mandatory Terms & Conditions:
                        </p>
                        <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
                          {sec.content.rules.map((rule, rIdx) => (
                            <li key={rIdx} className="flex items-start gap-2.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                              <span className="leading-relaxed">{rule}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Special Warning Callout */}
                    {sec.content.callout && (
                      <div className="mt-5 p-4 sm:p-5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3.5">
                        <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-bold text-amber-200 mb-1">
                            {sec.content.callout.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-amber-200/80 leading-relaxed">
                            {sec.content.callout.text}
                          </p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}

              {/* Bottom Interactive Acceptance Panel */}
              <div className="mt-12 p-6 sm:p-8 rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-[#0A1224] via-[#080F1F] to-[#0A1224] shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <ShieldCheck className="h-48 w-48 text-primary" />
                </div>

                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                    <Sparkles className="h-4 w-4" />
                    <span>User Acknowledgment</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-3">
                    Acknowledge Terms & Policies
                  </h3>

                  <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl mb-6">
                    By accessing Baba Gaming Store, depositing wallet credits, or placing in-game diamond
                    and voucher orders, you acknowledge that you have reviewed and unconditionally accepted
                    these Terms & Conditions.
                  </p>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-primary/15">
                    <button
                      onClick={handleToggleAgree}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                        hasAgreed
                          ? "bg-primary/15 border-primary text-primary hover:bg-primary/20"
                          : "bg-[#080F1F] border-primary/25 text-muted-foreground hover:text-foreground hover:border-primary/50"
                      }`}
                    >
                      <div
                        className={`h-5 w-5 rounded-md flex items-center justify-center border transition-colors ${
                          hasAgreed
                            ? "bg-primary border-primary text-black"
                            : "border-muted-foreground/40 bg-transparent"
                        }`}
                      >
                        {hasAgreed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </div>
                      <span>
                        {hasAgreed
                          ? "✓ You have agreed to these terms"
                          : "I confirm I have read and agree"}
                      </span>
                    </button>

                    <div className="flex items-center gap-3">
                      <Link
                        to="/products"
                        className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-primary to-secondary text-black hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/10"
                      >
                        Browse Digital Store
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Related Policies Links */}
              <div className="pt-6 border-t border-primary/10 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span>Related Policies:</span>
                  <Link
                    to="/coupon-policy"
                    className="text-primary hover:underline font-medium"
                  >
                    Coupon & Promotion Policy
                  </Link>
                  <span>·</span>
                  <Link
                    to="/help-support"
                    className="text-primary hover:underline font-medium"
                  >
                    Help & Store FAQ
                  </Link>
                </div>
                <span>Official Document ID: BG-TOS-2026-NEP</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Back to Top Button */}
      {readProgress > 15 && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-20 right-6 z-40 p-3 rounded-full bg-[#0A1224] border border-primary/30 text-primary shadow-xl shadow-black/50 hover:bg-primary hover:text-black transition-all active:scale-90"
          title="Scroll back to top"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <Footer />
    </div>
  );
};

export default RefundPolicy;
