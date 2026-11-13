import { useLiveOrders } from "@/hooks/useLiveOrders";

export const OpeningHours = () => {
  const liveOrders = useLiveOrders();

  // Repeat orders enough times to ensure continuous seamless marquee loop
  const repeatCount = liveOrders.length > 0 ? Math.max(2, Math.ceil(8 / liveOrders.length)) : 0;
  const displayOrders = repeatCount > 0 ? Array(repeatCount).fill(liveOrders).flat() : [];

  return (
    <section className="py-2 sm:py-3 bg-background select-none">
      <div className="container mx-auto px-2 sm:px-4">
        {/* Full-width Compact Horizontal Glass Bar */}
        <div className="relative w-full h-10 sm:h-11 rounded-xl bg-[#081220]/90 backdrop-blur-xl border border-white/10 shadow-lg flex items-center overflow-hidden px-2.5 sm:px-3.5">
          {/* LEFT / STATIC AREA: LIVE ORDERS Badge in Green */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="text-emerald-400 font-bold uppercase tracking-wider text-[10px] sm:text-xs whitespace-nowrap">
              LIVE ORDERS
            </span>
          </div>

          {/* Thin Vertical Separator Divider */}
          <div className="h-4 sm:h-5 w-[1px] bg-slate-700/60 mx-2 sm:mx-3.5 shrink-0" />

          {/* LIVE ORDERS AREA: Seamless Continuous Right-to-Left Ticker */}
          <div
            className="flex-1 min-w-0 overflow-hidden relative h-full flex items-center"
            style={{
              WebkitMaskImage:
                "linear-gradient(90deg, transparent 0%, black 12px, black calc(100% - 12px), transparent 100%)",
              maskImage:
                "linear-gradient(90deg, transparent 0%, black 12px, black calc(100% - 12px), transparent 100%)",
            }}
          >
            {liveOrders.length === 0 ? (
              <div className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-400 font-medium px-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80 animate-ping shrink-0" />
                <span className="truncate">
                  Live orders feed active • Recent orders will stream here when completed in Admin Panel
                </span>
              </div>
            ) : (
              <div className="live-orders-track">
                {displayOrders.map((order, idx) => (
                  <div
                    key={`${order.id}-${idx}`}
                    className="flex items-center gap-1.5 sm:gap-2 mx-3 sm:mx-4.5 shrink-0 text-[11px] sm:text-xs whitespace-nowrap"
                  >
                    {/* Real customer masked name (hidden with ****) */}
                    <span className="font-semibold text-white tracking-wide">
                      {order.maskedName}
                    </span>
                    <span className="text-slate-400 font-normal">
                      purchased
                    </span>
                    {/* Exact real product package purchase */}
                    <span className="font-medium text-slate-100">
                      {order.packageName}
                    </span>
                    {/* Exact amount in NPR */}
                    <span className="font-bold text-[#26F7FD] ml-0.5">
                      NPR {order.amount.toLocaleString()}
                    </span>
                    {/* Clean bullet separator */}
                    <span className="text-slate-600 ml-3 sm:ml-4.5 font-normal select-none">
                      •
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export const LiveOrdersBar = OpeningHours;
export default OpeningHours;
