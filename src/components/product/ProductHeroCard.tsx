import { Star, Zap, ShieldCheck } from "lucide-react";
import { WishlistButton } from "@/components/WishlistButton";

interface ProductHeroCardProps {
  title: string;
  badgeText?: string;
  description?: string;
  image: string;
  rating?: string;
  trustedCount?: string;
  deliveryTime?: string;
  regionNotice?: string;
  productKey?: string;
}

export const ProductHeroCard = ({
  title,
  badgeText = "Instant Delivery",
  description = "Official all region top-up. Delivered straight to your account.",
  image,
  rating = "4.8",
  trustedCount = "Trusted by thousands",
  deliveryTime = "Instant delivery (60s)",
  regionNotice = "Official Nepal top-up",
  productKey,
}: ProductHeroCardProps) => {
  return (
    <div className="relative w-full rounded-2xl bg-[#090f1d] border border-white/10 p-4 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)] overflow-hidden">
      {/* Subtle Ambient Top-Left Cyan Glow */}
      <div className="absolute -top-16 -left-16 w-60 h-60 bg-cyan-500/10 blur-[80px] rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left: Product Icon & Info */}
        <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
          {/* Square Image Icon with Rounded Corners */}
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-white/15 bg-black/40 shrink-0 shadow-lg">
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>

          {/* Title, Badge & Taglines */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight">
                {title}
              </h1>

              {badgeText && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-bold bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.18)]">
                  {badgeText}
                </span>
              )}
            </div>

            <p className="mt-1 text-xs sm:text-sm text-slate-400 leading-relaxed max-w-2xl">
              {description}
            </p>

            {/* Trust Bullets Row */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
              {/* Rating */}
              <div className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-[#fbbf24] text-[#fbbf24]" />
                <span className="font-semibold text-white">{rating}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400">{trustedCount}</span>
              </div>

              {/* Delivery */}
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#26F7FD]" />
                <span className="text-slate-300">{deliveryTime}</span>
              </div>

              {/* Region (Blue / Cyan) */}
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-slate-300">{regionNotice}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Wishlist Icon Button */}
        {productKey && (
          <div className="self-end sm:self-center shrink-0">
            <WishlistButton
              productId={productKey}
              productName={title}
              className="relative top-0 right-0 h-10 w-10 bg-white/5 hover:bg-white/10 border border-white/10"
            />
          </div>
        )}
      </div>
    </div>
  );
};
