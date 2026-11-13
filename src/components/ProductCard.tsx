import { useState, useMemo } from "react";
import { Link } from "@/lib/router-compat";
import { Loader2 } from "lucide-react";
import { OfferBadge } from "@/components/offers/OfferBadge";
import { WishlistButton } from "@/components/WishlistButton";

interface ProductCardProps {
  image: string;
  title: string;
  description?: string | null;
  link?: string;
  productId?: string;
  onBuyNow?: () => void;
  badgeText?: string;
  badgeColor?: string;
  badgeTextColor?: string;
  badgeAnimation?: string;
}

const placeholderColors = [
  "hsl(var(--primary))",
  "hsl(262 80% 50%)",
  "hsl(340 75% 50%)",
  "hsl(200 80% 45%)",
  "hsl(160 60% 40%)",
  "hsl(30 85% 50%)",
];

export const ProductCard = ({ image, title, description, link, productId, badgeText, badgeColor, badgeTextColor, badgeAnimation }: ProductCardProps) => {
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const placeholderBg = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < title.length; i++) hash = title.charCodeAt(i) + ((hash << 5) - hash);
    return placeholderColors[Math.abs(hash) % placeholderColors.length];
  }, [title]);

  const initial = title.charAt(0).toUpperCase();

  const CardContent = (
    <div className="group cursor-pointer">
      <div className="card-premium sheen-strong overflow-hidden rounded-xl transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_18px_36px_-16px_hsl(var(--primary)/0.4)] relative">
        <div className="aspect-square overflow-hidden relative">
          {badgeText && (
            <OfferBadge text={badgeText} color={badgeColor} textColor={badgeTextColor} animation={badgeAnimation} />
          )}
          {productId && <WishlistButton productId={productId} productName={title} />}
          {imageLoading && !imageError && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/60">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          {imageError || !image ? (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-1"
              style={{ backgroundColor: placeholderBg }}
            >
              <span className="text-4xl font-bold text-white/90">{initial}</span>
              <span className="text-[10px] text-white/70 px-2 text-center line-clamp-1">{title}</span>
            </div>
          ) : (
            <img
              src={image}
              alt={title}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-110 group-hover:brightness-110 ${
                imageLoading ? 'opacity-0' : 'opacity-100'
              }`}
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageLoading(false);
                setImageError(true);
              }}
            />
          )}
        </div>
        <div className="p-2.5 sm:p-3.5 text-center flex flex-col justify-between flex-1">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-foreground/90 tracking-wide line-clamp-2 transition-colors group-hover:text-primary">
              {title}
            </p>
            {description && description.trim() && (
              <div className="mt-2 border-t border-border/30 pt-2 text-left">
                <p className={`whitespace-pre-line break-words text-[11px] sm:text-xs leading-relaxed text-muted-foreground ${expanded ? "" : "line-clamp-3"}`}>
                  {description}
                </p>
                {description.length > 90 && (
                  <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setExpanded((v) => !v); }}
                    className="mt-1 text-[11px] sm:text-xs font-semibold text-primary hover:underline"
                  >
                    {expanded ? "Read Less" : "Read More"}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="mt-2.5 pt-1">
            <span className="inline-flex w-full h-8 sm:h-8.5 rounded-full bg-white hover:bg-slate-100 text-black border border-white font-bold text-xs tracking-wide items-center justify-center shadow-[0_2px_8px_rgba(255,255,255,0.2)] hover:shadow-[0_4px_12px_rgba(255,255,255,0.35)] active:scale-[0.98] transition-all">
              Buy Now
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  if (link) {
    return <Link to={link}>{CardContent}</Link>;
  }

  return CardContent;
};
