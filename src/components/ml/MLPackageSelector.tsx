import { useEffect, useState, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { callUG, type UGPublicProduct } from "@/lib/ugMlbbApi";
import { useGamePrices } from "@/hooks/useGamePrices";
import { ProductStepContainer } from "@/components/product/ProductStepContainer";
import { PackageGridCard } from "@/components/product/PackageGridCard";

export interface MLPackage {
  id: string;
  type: "diamond" | "special";
  name: string;
  quantity: number;
  price: number;
  currency: string;
  providerProductId?: string;
}

interface MLPackageSelectorProps {
  selectedPackage: MLPackage | null;
  onSelectPackage: (pkg: MLPackage) => void;
}

export const MLPackageSelector = ({ selectedPackage, onSelectPackage }: MLPackageSelectorProps) => {
  const { prices: dbPrices, loading: dbLoading, error: dbError } = useGamePrices("mobile_legends");
  const [ugProducts, setUgProducts] = useState<UGPublicProduct[]>([]);

  useEffect(() => {
    callUG<{ products: UGPublicProduct[] }>("products")
      .then((r) => setUgProducts(r.products ?? []))
      .catch(() => undefined);
  }, []);

  // Product Management (game_product_prices) is the single source of truth for all pricing
  const items: MLPackage[] = useMemo(() => {
    if (!dbPrices || dbPrices.length === 0) return [];

    return dbPrices.map((p) => {
      const cleanName = p.package_name.trim().toLowerCase();
      // Ensure quantity matches the diamond count in the package name (guards against quantity typos in DB)
      const matchNum = p.package_name.match(/^(\d+)\s*Diamonds/i);
      const verifiedQty = matchNum ? parseInt(matchNum[1], 10) : p.quantity;

      const ugMatch = ugProducts.find(
        (u) =>
          u.product_id === p.package_id ||
          u.name.toLowerCase().trim() === cleanName ||
          (verifiedQty > 0 && u.diamonds === verifiedQty)
      );
      const isDiamond = verifiedQty > 0 || /diamond/i.test(p.package_name);
      return {
        id: p.package_id || p.id,
        providerProductId: ugMatch?.product_id || p.package_id,
        type: (isDiamond ? "diamond" : "special") as "diamond" | "special",
        name: p.package_name,
        quantity: verifiedQty,
        price: Number(p.price),
        currency: p.currency || "रू",
      };
    });
  }, [dbPrices, ugProducts]);

  if (dbLoading) {
    return (
      <ProductStepContainer
        step={2}
        title="Choose your pack"
        subtitle="All diamond packs include bonus. Instant auto-delivery."
      >
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#26F7FD]" />
          <span className="ml-2.5 text-sm text-slate-400">Loading MLBB packages...</span>
        </div>
      </ProductStepContainer>
    );
  }

  if (items.length === 0 && dbError) {
    return (
      <ProductStepContainer
        step={2}
        title="Choose your pack"
        subtitle="All diamond packs include bonus. Instant auto-delivery."
      >
        <p className="text-center text-rose-400 py-8 text-sm">Failed to load packages. Please refresh the page.</p>
      </ProductStepContainer>
    );
  }

  const diamonds = items.filter((p) => p.type === "diamond");
  const special = items.filter((p) => p.type === "special");

  return (
    <ProductStepContainer
      step={2}
      title="Choose your pack"
      subtitle="All diamond packs include bonus. Instant auto-delivery."
      badgeRight={`${items.length} packs`}
    >
      <div className="space-y-6">
        {diamonds.length > 0 && (
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3 font-bold">
              Diamonds Top-Up
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {diamonds.map((pkg) => (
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
        )}

        {special.length > 0 && (
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3 font-bold">
              Passes &amp; Subscriptions
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {special.map((pkg) => (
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
