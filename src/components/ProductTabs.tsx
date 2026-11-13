import { useState, useMemo } from "react";
import { Gamepad2, Tv, Layers } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useCatalog } from "@/hooks/useCatalog";
import type { ProductGroup } from "@/config/products";

export const ProductTabs = () => {
  const { items, loading } = useCatalog();
  const [activeGroup, setActiveGroup] = useState<ProductGroup>("topup");

  const topupCount = useMemo(
    () => items.filter((i) => i.group === "topup").length,
    [items]
  );
  const subCount = useMemo(
    () => items.filter((i) => i.group === "subscription").length,
    [items]
  );

  const categories = [
    {
      value: "topup" as ProductGroup,
      label: "GAME TOP-UP",
      icon: Gamepad2,
      count: topupCount,
    },
    {
      value: "subscription" as ProductGroup,
      label: "SUBSCRIPTIONS",
      icon: Tv,
      count: subCount,
    },
  ];

  const currentItems = useMemo(
    () => items.filter((item) => item.group === activeGroup),
    [items, activeGroup]
  );

  if (loading) {
    return (
      <section className="container mx-auto px-3 sm:px-4 py-8">
        <div className="text-center py-10 text-muted-foreground">Loading products...</div>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-2 sm:px-4 py-4 sm:py-7">
      {/* Mobile Horizontal Category Selector (< md) */}
      <div className="flex md:hidden items-center gap-2 overflow-x-auto scrollbar-hide pb-2.5 mb-3 w-full">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeGroup === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => setActiveGroup(cat.value)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs whitespace-nowrap transition-all duration-300 cursor-pointer shrink-0 ${
                isActive
                  ? "bg-cyan-500/15 border border-cyan-400/40 text-[#26F7FD] shadow-[0_0_12px_rgba(38,247,253,0.12)]"
                  : "bg-[#07111e]/80 border border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{cat.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive
                    ? "bg-[#26F7FD]/20 text-[#26F7FD]"
                    : "bg-white/10 text-slate-400"
                }`}
              >
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Layout: Left-Side Category Navigation Panel + Product Collection Grid */}
      <div className="flex flex-col md:flex-row items-start gap-4 sm:gap-6 w-full">
        {/* Desktop / Tablet Left Category Sidebar */}
        <aside className="hidden md:flex flex-col w-[200px] lg:w-[230px] shrink-0 sticky top-20 rounded-2xl bg-[#07111e]/85 backdrop-blur-xl border border-white/10 p-3 sm:p-4 shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
          {/* Header */}
          <div className="flex items-center gap-2 px-2 py-1 mb-2.5 text-slate-400 uppercase text-[11px] font-bold tracking-wider">
            <Layers className="w-3.5 h-3.5 text-[#26F7FD]" />
            <span>Categories</span>
          </div>

          {/* Vertical Menu */}
          <div className="flex flex-col gap-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeGroup === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setActiveGroup(cat.value)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "bg-cyan-500/15 border border-cyan-400/40 text-[#26F7FD] shadow-[0_0_15px_rgba(38,247,253,0.12)]"
                      : "bg-white/[0.02] border border-white/5 text-slate-400 hover:text-white hover:bg-white/[0.05] hover:border-white/10"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{cat.label}</span>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      isActive
                        ? "bg-[#26F7FD]/20 text-[#26F7FD]"
                        : "bg-white/10 text-slate-400"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Product Grid Area */}
        <div className="flex-1 min-w-0 w-full">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 animate-fade-in">
            {currentItems.map((item) => (
              <ProductCard
                key={item.key}
                productId={item.key}
                image={item.image}
                title={item.title}
                description={(item as any).description}
                link={item.link}
                badgeText={item.badgeText}
                badgeColor={item.badgeColor}
                badgeTextColor={item.badgeTextColor}
                badgeAnimation={item.badgeAnimation}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductTabs;
