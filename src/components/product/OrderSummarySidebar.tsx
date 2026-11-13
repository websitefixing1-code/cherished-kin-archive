import { ShoppingBag, Lock, ArrowRight, ShieldCheck } from "lucide-react";

interface OrderSummarySidebarProps {
  productTitle: string;
  productImage: string;
  selectedPackageName?: string | null;
  accountId?: string | null;
  region?: string;
  packPrice?: number | null;
  currency?: string;
  discountAmount?: number;
  discountPercentage?: number;
  onPayNow: () => void;
  isReadyToPay: boolean;
  disabledReason?: string;
  isProcessing?: boolean;
}

export const OrderSummarySidebar = ({
  productTitle,
  productImage,
  selectedPackageName,
  accountId,
  region = "Nepal (Global)",
  packPrice = 0,
  currency = "रू",
  discountAmount = 0,
  discountPercentage,
  onPayNow,
  isReadyToPay,
  disabledReason,
  isProcessing = false,
}: OrderSummarySidebarProps) => {
  const currentPrice = packPrice || 0;
  const discount = Math.max(0, discountAmount || 0);
  const totalPayable = Math.max(0, currentPrice - discount);

  const formattedTotal = totalPayable.toLocaleString();

  return (
    <div className="sticky top-20 rounded-2xl bg-[#090f1d] border border-white/10 p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)] flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#26F7FD]" />
            <span className="font-extrabold text-xs sm:text-sm uppercase tracking-wider text-white">
              ORDER SUMMARY
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[#26F7FD] text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#26F7FD] animate-pulse" />
            <span>live</span>
          </div>
        </div>

        {/* Selected Product Preview Box */}
        <div className="flex items-center gap-3.5 my-4 p-3 rounded-xl bg-white/[0.03] border border-white/5">
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/10 bg-black/40 shrink-0">
            <img
              src={productImage}
              alt={productTitle}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 truncate">
              {productTitle}
            </p>
            <p className="text-sm font-bold text-white truncate">
              {selectedPackageName || "No pack selected"}
            </p>
          </div>
        </div>

        {/* Breakdown Detail Rows */}
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Account</span>
            <span className="font-mono font-medium text-white truncate max-w-[170px]">
              {accountId && accountId.trim() ? accountId : "—"}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Region</span>
            <span className="font-medium text-white">{region}</span>
          </div>

          <div className="flex items-center justify-between text-slate-300 pt-1">
            <span className="text-slate-400">Pack price</span>
            <span className="font-semibold text-white">
              {currentPrice > 0 ? `${currency} ${currentPrice.toLocaleString()}` : "—"}
            </span>
          </div>

          {discount > 0 && (
            <div className="flex items-center justify-between text-emerald-400">
              <span>Discount {discountPercentage ? `(${discountPercentage}%)` : ""}</span>
              <span className="font-semibold">
                - {currency} {discount.toLocaleString()}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Platform fee</span>
            <span className="font-semibold text-cyan-400">Free</span>
          </div>
        </div>

        {/* Dotted / Thin Separator */}
        <div className="my-5 border-t border-dashed border-white/10" />

        {/* Total Payable Area */}
        <div className="mb-5">
          <div className="flex items-baseline justify-between mb-1">
            <span className="text-[11px] font-mono uppercase font-bold tracking-wider text-slate-400">
              TOTAL PAYABLE
            </span>
            <span className="text-[11px] text-slate-400">Instant Delivery</span>
          </div>

          <div className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            {currency} {formattedTotal}
          </div>

          <p className="mt-1 text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Pay via Wallet Pay or QR Pay</span>
          </p>
        </div>
      </div>

      {/* Action Button (Baba Gaming Cyan Blue) */}
      <button
        type="button"
        onClick={onPayNow}
        disabled={!isReadyToPay || isProcessing}
        className={`w-full py-3.5 px-4 rounded-xl font-black text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
          isReadyToPay && !isProcessing
            ? "bg-[#26F7FD] hover:bg-[#6efaff] text-black shadow-[0_4px_20px_rgba(38,247,253,0.35)] hover:scale-[1.02] active:scale-[0.98]"
            : "bg-white/10 text-slate-400 cursor-not-allowed border border-white/5 opacity-70"
        }`}
      >
        <Lock className="w-4 h-4" />
        <span>
          {isProcessing
            ? "Processing..."
            : isReadyToPay
            ? `Pay ${currency} ${formattedTotal} now`
            : disabledReason || "Enter Details & Select Pack"}
        </span>
        {isReadyToPay && !isProcessing && <ArrowRight className="w-4 h-4" />}
      </button>
    </div>
  );
};
