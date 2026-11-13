import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowLeft, User, Check, MessageCircle, ShieldCheck } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WHATSAPP_LINK, BRAND_NAME } from "@/config/brand";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { ProductStepContainer } from "@/components/product/ProductStepContainer";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";

export interface PlaceholderPackage {
  id: string;
  name: string;
  detail: string;
  price?: number;
}

interface ComingSoonProductPageProps {
  productKey: string;
  title: string;
  subtitle: string;
  image: string;
  packages: PlaceholderPackage[];
  inputLabel: string;
}

export const ComingSoonProductPage = ({
  productKey,
  title,
  subtitle,
  image,
  packages,
  inputLabel,
}: ComingSoonProductPageProps) => {
  const [selectedPack, setSelectedPack] = useState<PlaceholderPackage | null>(null);
  const [accountId, setAccountId] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  const handleVerify = () => {
    if (accountId.trim().length >= 3) {
      setIsVerified(true);
    }
  };

  const handleOrderWhatsApp = () => {
    const message = encodeURIComponent(
      `Hello Baba Gaming Store! I would like to order ${title} - ${
        selectedPack ? selectedPack.name : "Top-Up"
      }. My ${inputLabel}: ${accountId || "Not provided"}`
    );
    window.open(`${WHATSAPP_LINK}?text=${message}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />

      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Navigation Breadcrumb */}
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> All products
        </Link>

        {/* Top Product Hero Card (Matching Reference Image) */}
        <ProductHeroCard
          title={title}
          badgeText="-10% on every pack"
          description={subtitle || "Official all region top-up. Delivered straight to your account."}
          image={image}
          rating="4.8"
          trustedCount="Thousands of Gamers"
          deliveryTime="Instant Support & Delivery"
          regionNotice="Official Nepal Top-Up"
          productKey={productKey}
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: Account Details */}
            <ProductStepContainer
              step={1}
              title="Account details"
              subtitle={`Please provide your ${inputLabel} for direct delivery.`}
            >
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    {inputLabel} <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3.5 text-slate-500 pointer-events-none">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder={`Enter your ${inputLabel}`}
                      value={accountId}
                      onChange={(e) => {
                        setAccountId(e.target.value);
                        setIsVerified(false);
                      }}
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#0e1626] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={handleVerify}
                    disabled={!accountId.trim()}
                    className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                      isVerified
                        ? "bg-cyan-500/15 border-cyan-400/40 text-[#26F7FD] shadow-[0_0_15px_rgba(38,247,253,0.15)]"
                        : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-300 hover:text-white"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isVerified ? "Account Details Ready" : `Verify ${inputLabel}`}</span>
                  </button>
                </div>
              </div>
            </ProductStepContainer>

            {/* Step 2: Choose your pack */}
            <ProductStepContainer
              step={2}
              title="Choose your pack"
              subtitle="All packs include bonus. Instant auto-delivery."
              badgeRight={`${packages.length} packs`}
            >
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                {packages.map((pkg) => {
                  const isSelected = selectedPack?.id === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPack(pkg)}
                      className={`group relative overflow-hidden rounded-xl p-3.5 sm:p-4 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[92px] sm:min-h-[100px] ${
                        isSelected
                          ? "bg-[#0b1526] border-2 border-[#26F7FD] shadow-[0_0_24px_rgba(38,247,253,0.3)] ring-1 ring-[#26F7FD] scale-[1.02]"
                          : "bg-[#0a101d]/90 border border-white/10 hover:border-cyan-400/50 hover:bg-[#0f172a] hover:scale-[1.01]"
                      }`}
                    >
                      <span className="absolute top-0 right-0 bg-[#10b981] text-black font-black text-[9px] px-2.5 py-0.5 rounded-bl-lg shadow-sm tracking-tight select-none">
                        SAVE 10%
                      </span>

                      <div className="pr-10">
                        <p className="text-sm sm:text-base font-extrabold text-white tracking-tight leading-snug">
                          {pkg.name}
                        </p>
                        {pkg.detail && (
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">
                            {pkg.detail}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-xs sm:text-sm font-bold text-cyan-400">
                          Live WhatsApp Rate
                        </span>
                      </div>

                      {isSelected && (
                        <div className="absolute bottom-2.5 right-2.5 w-5 h-5 rounded-full bg-[#26F7FD] text-black flex items-center justify-center shadow-md">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </ProductStepContainer>

            {/* Store Information Guarantee */}
            <div className="p-4 rounded-2xl bg-[#090f1d] border border-white/10 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-cyan-400 shrink-0" />
              <p className="text-xs text-slate-400">
                Official top-up via {BRAND_NAME} verified merchant network. Direct game server delivery within minutes.
              </p>
            </div>
          </div>

          {/* Right Column: Sticky Order Summary Card */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle={title.toUpperCase()}
              productImage={image}
              selectedPackageName={selectedPack?.name || null}
              accountId={accountId || null}
              region="Nepal / Global"
              packPrice={0}
              currency="रू"
              discountAmount={0}
              onPayNow={handleOrderWhatsApp}
              isReadyToPay={Boolean(selectedPack && accountId.trim())}
              disabledReason={
                !accountId.trim()
                  ? `Enter ${inputLabel}`
                  : !selectedPack
                  ? "Select a Pack"
                  : undefined
              }
            />
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
};
