import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Clock, Headphones, Mail, MessageCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SUPPORT_EMAIL, WHATSAPP_LINK, WHATSAPP_NUMBER } from "@/config/brand";

const rowClass =
  "flex flex-col items-start gap-3 rounded-2xl border border-primary/25 bg-card/70 p-4 transition-all hover:border-primary/60 hover:bg-primary/5 sm:flex-row sm:items-center sm:gap-4";
const rowIconClass =
  "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/40";
const pillClass =
  "inline-flex max-w-full items-center gap-2 rounded-full border border-primary/50 px-4 py-2 text-sm font-bold text-foreground";

const HelpSupport = () => (
  <div className="min-h-screen bg-background">
    <Header />
    <main className="container mx-auto max-w-2xl px-4 pb-32 pt-6">
      <Link to="/account" className="mb-6 inline-flex items-center gap-2 font-medium text-foreground hover:text-primary">
        <ArrowLeft className="h-5 w-5" /> Back to My Account
      </Link>

      <section className="rounded-3xl border border-primary/30 bg-card/60 p-6 md:p-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/40">
            <Headphones className="h-8 w-8" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-foreground md:text-3xl">
              Baba Gaming <span className="text-primary">Support</span>
            </h1>
            <p className="mt-1 text-lg text-muted-foreground">We're here to help 24/7</p>
            <span className="mt-2 block h-1 w-24 rounded-full bg-primary" />
          </div>
        </div>

        {/* Intro */}
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          Have questions about your top-up order, wallet, or account? Our support team in{" "}
          <span className="font-semibold text-primary">Nepal</span> is here to help you anytime.
        </p>

        {/* Contact rows */}
        <div className="mt-6 space-y-4">
          <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className={rowClass}>
            <span className="flex min-w-0 flex-1 items-center gap-4">
              <span className={rowIconClass}><MessageCircle className="h-7 w-7" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold text-foreground">WhatsApp:</span>
                <span className="block text-sm text-muted-foreground">Chat with us anytime</span>
              </span>
            </span>
            <span className={pillClass}>
              <MessageCircle className="h-4 w-4 shrink-0 text-primary" /> +977 {WHATSAPP_NUMBER}
            </span>
          </a>

          <a href={`mailto:${SUPPORT_EMAIL}`} className={rowClass}>
            <span className="flex min-w-0 flex-1 items-center gap-4">
              <span className={rowIconClass}><Mail className="h-7 w-7" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold text-foreground">Email:</span>
                <span className="block text-sm text-muted-foreground">Send us your query</span>
              </span>
            </span>
            <span className={pillClass}>
              <Mail className="h-4 w-4 shrink-0 text-primary" /> <span className="truncate">{SUPPORT_EMAIL}</span>
            </span>
          </a>

          <div className={rowClass}>
            <span className="flex min-w-0 flex-1 items-center gap-4">
              <span className={rowIconClass}><Clock className="h-7 w-7" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold text-foreground">Hours:</span>
                <span className="block text-sm text-muted-foreground">We're always online</span>
              </span>
            </span>
            <span className={pillClass}>
              <Clock className="h-4 w-4 shrink-0 text-primary" /> 24/7 Auto &amp; Live Support
            </span>
          </div>
        </div>

        {/* Chat button */}
        <Link
          to="/support"
          className="mt-8 flex w-full items-center justify-center gap-4 rounded-2xl bg-gradient-to-r from-primary to-blue-500 px-6 py-5 text-lg font-bold text-primary-foreground shadow-lg shadow-primary/40 transition-transform hover:scale-[1.01] active:scale-[0.99]"
        >
          <Headphones className="h-7 w-7" />
          <span className="h-8 w-px bg-primary-foreground/40" />
          Chat with Baba Gaming Support
          <ArrowRight className="h-6 w-6" />
        </Link>
      </section>
    </main>
    <Footer />
  </div>
);

export default HelpSupport;
