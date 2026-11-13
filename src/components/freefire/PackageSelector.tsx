import { Package } from "@/data/freefirePackages";
import { Loader2 } from "lucide-react";
import { useGamePrices } from "@/hooks/useGamePrices";
import { useMemo } from "react";
import { ProductStepContainer } from "@/components/product/ProductStepContainer";
import { PackageGridCard } from "@/components/product/PackageGridCard";

interface PackageSelectorProps {
  selectedPackage: Package | null;
  onSelectPackage: (pkg: Package) => void;
}

export const PackageSelector = ({ selectedPackage, onSelectPackage }: PackageSelectorProps) => {
  const { prices, loading, getPricesByType } = useGamePrices('freefire');

  // Convert DB prices to Package format with real-time prices
  const topUpPackages = useMemo(() => {
    const dbPrices = getPricesByType('topup');
    return dbPrices.map((p) => ({
      id: p.package_id,
      type: 'topup' as const,
      name: p.package_name,
      quantity: p.quantity,
      price: p.price,
      currency: '💵' as const,
    }));
  }, [prices]);

  const specialDeals = useMemo(() => {
    const dbPrices = getPricesByType('special');
    return dbPrices.map((p) => ({
      id: p.package_id,
      type: 'special' as const,
      name: p.package_name,
      quantity: p.quantity,
      price: p.price,
      currency: '💵' as const,
    }));
  }, [prices]);

  const totalPackCount = topUpPackages.length + specialDeals.length;

  if (loading) {
    return (
      <ProductStepContainer
        step={2}
        title="Choose your pack"
        subtitle="All packs include bonus. Instant auto-delivery."
      >
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#26F7FD]" />
          <span className="ml-2.5 text-sm text-slate-400">Loading Free Fire diamond packs...</span>
        </div>
      </ProductStepContainer>
    );
  }

  return (
    <ProductStepContainer
      step={2}
      title="Choose your pack"
      subtitle="All diamond packs include bonus. Instant auto-delivery."
      badgeRight={`${totalPackCount} packs`}
    >
      <div className="space-y-6">
        {/* Diamond Packs Grid */}
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3 font-bold">
            Diamond Top-Up
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {topUpPackages.map((pkg) => (
              <PackageGridCard
                key={pkg.id}
                id={pkg.id}
                name={pkg.name}
                quantity={pkg.quantity}
                unitLabel="Diamonds"
                price={pkg.price}
                currency="रू"
                isSelected={selectedPackage?.id === pkg.id}
                onSelect={() => onSelectPackage(pkg)}
              />
            ))}
          </div>
        </div>

        {/* Special Deals & Passes */}
        {specialDeals.length > 0 && (
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3 font-bold">
              Special Deals &amp; Passes
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {specialDeals.map((pkg) => (
                <PackageGridCard
                  key={pkg.id}
                  id={pkg.id}
                  name={pkg.name}
                  price={pkg.price}
                  currency="रू"
                  isSelected={selectedPackage?.id === pkg.id}
                  onSelect={() => onSelectPackage(pkg)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </ProductStepContainer>
  );
};
