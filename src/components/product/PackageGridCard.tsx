import { Check } from "lucide-react";

interface PackageGridCardProps {
  id: string;
  name: string;
  quantity?: number;
  unitLabel?: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  discountBadge?: string;
  isSelected: boolean;
  onSelect: () => void;
}

export const PackageGridCard = ({
  name,
  quantity,
  unitLabel,
  price,
  originalPrice,
  currency = "रू",
  discountBadge,
  isSelected,
  onSelect,
}: PackageGridCardProps) => {
  // Only display original price if explicitly configured and higher than selling price
  const hasOriginalPrice = typeof originalPrice === "number" && originalPrice > price;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group relative overflow-hidden rounded-xl p-3.5 sm:p-4 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[92px] sm:min-h-[100px] ${
        isSelected
          ? "bg-[#0b1526] border-2 border-[#26F7FD] shadow-[0_0_24px_rgba(38,247,253,0.3)] ring-1 ring-[#26F7FD] scale-[1.02]"
          : "bg-[#0a101d]/90 border border-white/10 hover:border-cyan-400/50 hover:bg-[#0f172a] hover:scale-[1.01]"
      }`}
    >
      {/* Top-Right Corner Save Ribbon / Badge only if explicitly provided */}
      {discountBadge && (
        <span className="absolute top-0 right-0 bg-[#10b981] text-black font-black text-[9px] px-2.5 py-0.5 rounded-bl-lg shadow-sm tracking-tight select-none">
          {discountBadge}
        </span>
      )}

      {/* Package Amount & Name */}
      <div className="pr-12">
        <p className="text-sm sm:text-base font-extrabold text-white tracking-tight leading-snug">
          {name}
        </p>
        {quantity && unitLabel && !name.toLowerCase().includes(unitLabel.toLowerCase()) && (
          <p className="text-[11px] text-slate-400 truncate mt-0.5">{quantity} {unitLabel}</p>
        )}
      </div>

      {/* Price with Original Price Strikethrough if configured */}
      <div className="mt-3 flex items-baseline gap-2">
        <span
          className={`text-sm sm:text-base font-black ${
            isSelected ? "text-[#26F7FD]" : "text-white"
          }`}
        >
          {currency} {price.toLocaleString()}
        </span>

        {hasOriginalPrice && (
          <span className="text-xs text-slate-500 line-through font-normal">
            {currency} {originalPrice.toLocaleString()}
          </span>
        )}
      </div>

      {/* Checkmark indicator when selected */}
      {isSelected && (
        <div className="absolute bottom-2.5 right-2.5 w-5 h-5 rounded-full bg-[#26F7FD] text-black flex items-center justify-center shadow-md">
          <Check className="w-3 h-3 stroke-[3]" />
        </div>
      )}
    </button>
  );
};
