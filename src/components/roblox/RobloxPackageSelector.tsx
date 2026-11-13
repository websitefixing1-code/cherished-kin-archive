import { useMemo } from "react";
import { Loader2 } from "lucide-react";
import { useGamePrices } from "@/hooks/useGamePrices";
import { ProductStepContainer } from "@/components/product/ProductStepContainer";
import { PackageGridCard } from "@/components/product/PackageGridCard";

export interface RobloxPackage {
  id: string;
  type: 'robux';
  name: string;
  quantity: number;
  price: number;
  currency: string;
}

interface RobloxPackageSelectorProps {
  selectedPackage: RobloxPackage | null;
  onSelectPackage: (pkg: RobloxPackage) => void;
}

export const RobloxPackageSelector = ({ selectedPackage, onSelectPackage }: RobloxPackageSelectorProps) => {
  const { prices, loading } = useGamePrices('roblox');

  const packages: RobloxPackage[] = useMemo(() => {
    return prices.map((p) => ({
      id: p.package_id,
      type: 'robux' as const,
      name: p.package_name,
      quantity: p.quantity,
      price: p.price,
      currency: p.currency,
    }));
  }, [prices]);

  if (loading) {
    return (
      <ProductStepContainer
        step={2}
        title="Choose your pack"
        subtitle="All Robux packages include instant delivery."
      >
        <div className="py-12 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#26F7FD]" />
          <span className="ml-2.5 text-sm text-slate-400">Loading Robux packages...</span>
        </div>
      </ProductStepContainer>
    );
  }

  return (
    <ProductStepContainer
      step={2}
      title="Choose your pack"
      subtitle="All Robux packages include instant auto-delivery."
      badgeRight={`${packages.length} packs`}
    >
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
        {packages.map((pkg) => (
          <PackageGridCard
            key={pkg.id}
            id={pkg.id}
            name={pkg.name}
            quantity={pkg.quantity}
            unitLabel="Robux"
            price={pkg.price}
            currency="रू"
            isSelected={selectedPackage?.id === pkg.id}
            onSelect={() => onSelectPackage(pkg)}
          />
        ))}
      </div>
    </ProductStepContainer>
  );
};
