import { Link, useNavigate } from "@/lib/router-compat";
import { ArrowRight } from "lucide-react";
import { useCatalog } from "@/hooks/useCatalog";

export const NewArrivals = () => {
  const { items, loading } = useCatalog();
  const navigate = useNavigate();

  // Defined priority order matching Baba Gaming Store's top titles
  const priorityKeys = [
    "free-fire",
    "pubg",
    "mobile-legends",
    "roblox",
    "clash-of-clans",
    "efootball",
    "unipin",
    "smile-coin",
    "netflix",
    "youtube",
    "chatgpt",
    "prime-video",
    "spotify",
    "capcut",
  ];

  const sortedItems = [...items].sort((a, b) => {
    const idxA = priorityKeys.indexOf(a.key);
    const idxB = priorityKeys.indexOf(b.key);
    const posA = idxA === -1 ? 999 : idxA;
    const posB = idxB === -1 ? 999 : idxB;
    return posA - posB;
  });

  // Duplicate items for a seamless, continuous, jump-free loop
  const displayProducts = [...sortedItems, ...sortedItems];

  if (loading && items.length === 0) {
    return null;
  }

  return (
    <section className="py-3 sm:py-5 bg-background select-none">
      <div className="container mx-auto px-2 sm:px-4">
        {/* Full-width Rounded Rectangular Container (Border Removed) */}
        <div className="relative w-full rounded-2xl bg-[#07111e]/85 backdrop-blur-xl p-3.5 sm:p-5 md:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.6)] overflow-hidden">
          {/* Top Header Row */}
          <div className="flex items-center justify-between mb-3.5 sm:mb-5 pb-1">
            {/* Left: Clean NEW pill badge (borderless, no AI logo) + "New Arrivals" title */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <span className="inline-flex items-center px-2.5 py-0.5 sm:px-3 sm:py-0.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider bg-[#26F7FD] text-black shadow-[0_0_12px_rgba(38,247,253,0.35)] shrink-0">
                NEW
              </span>
              <h2 className="text-base sm:text-lg md:text-xl font-bold tracking-tight text-white flex items-center">
                New Arrivals
              </h2>
            </div>

            {/* Right: View All → link */}
            <Link
              to="/products"
              className="group inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#26F7FD] hover:text-white transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Continuous Right-to-Left Animated Carousel */}
          <div
            className="w-full overflow-hidden relative py-1"
            style={{
              WebkitMaskImage:
                "linear-gradient(90deg, transparent 0%, black 16px, black calc(100% - 16px), transparent 100%)",
              maskImage:
                "linear-gradient(90deg, transparent 0%, black 16px, black calc(100% - 16px), transparent 100%)",
            }}
          >
            <div className="new-arrivals-track gap-2.5 sm:gap-3.5 md:gap-4">
              {displayProducts.map((product, idx) => (
                <div
                  key={`${product.key}-${idx}`}
                  onClick={() => navigate(product.link)}
                  className="w-[136px] sm:w-[155px] md:w-[172px] lg:w-[185px] shrink-0 rounded-xl bg-[#0b1626]/90 p-2 sm:p-2.5 flex flex-col justify-between group shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.6)] hover:bg-[#0e1d33] transition-all cursor-pointer select-none"
                >
                  {/* Gaming Product Image (Borderless) */}
                  <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-slate-900/80">
                    <img
                      src={product.image}
                      alt={product.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  {/* Product Name */}
                  <div className="pt-2 pb-1.5 px-0.5 text-center flex-1 flex items-center justify-center">
                    <h3 className="text-xs sm:text-sm font-semibold text-white tracking-tight line-clamp-1 group-hover:text-cyan-300 transition-colors">
                      {product.title}
                    </h3>
                  </div>

                  {/* BUY NOW Button: White & Black Colour */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(product.link);
                    }}
                    className="w-full h-8 sm:h-8.5 rounded-full bg-white hover:bg-slate-100 text-black font-bold text-xs tracking-wide flex items-center justify-center shadow-[0_2px_8px_rgba(255,255,255,0.2)] hover:shadow-[0_4px_12px_rgba(255,255,255,0.35)] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    Buy Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewArrivals;
