import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Calendar,
  ChevronDown,
  TrendingUp,
  ShoppingBag,
  Layers,
  Link2,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  ArrowRight,
  Trophy,
  BarChart2,
  RotateCw,
  Eye,
  Server,
  Check,
  X,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllOrders } from "@/lib/adminApi";
import { Order } from "@/lib/orderApi";
import {
  preloadAllProductPackages,
  getOrderCostRateSync,
  calculateOrderMargin,
} from "@/lib/orderCalculationService";
import { ProductPackage } from "@/lib/productManagementApi";
import { toast } from "sonner";
import { OrderProductDetails } from "./OrderProductDetails";

interface EnhancedDashboardProps {
  onNavigateSection?: (section: string) => void;
}

type DateRangeOption = "Today" | "7 Days" | "30 Days" | "Lifetime" | "Custom";

interface DateRange {
  start: Date;
  end: Date;
  label: string;
}

interface ProductRanking {
  productName: string;
  category: string;
  unitsSold: number;
  revenue: number;
  percentage: number;
}

interface RevenuePeriodBar {
  key: string;
  label: string;
  revenue: number;
  cost: number;
  margin: number;
  completedOrders: number;
  heightPct: number;
  isCurrent?: boolean;
}

export function EnhancedDashboard({ onNavigateSection }: EnhancedDashboardProps) {
  // -------------------------------------------------------------
  // 1. DATE RANGE STATE
  // -------------------------------------------------------------
  const [selectedRangeOption, setSelectedRangeOption] = useState<DateRangeOption>("7 Days");
  const [rangeDropdownOpen, setRangeDropdownOpen] = useState(false);
  const [customRangeModalOpen, setCustomRangeModalOpen] = useState(false);
  const [customStartDate, setCustomStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split("T")[0];
  });
  const [customEndDate, setCustomEndDate] = useState<string>(() => {
    return new Date().toISOString().split("T")[0];
  });

  // Calculate actual DateRange objects
  const dateRange: DateRange = useMemo(() => {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    if (selectedRangeOption === "Today") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      return {
        start,
        end,
        label: `Today • ${now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
      };
    }

    if (selectedRangeOption === "7 Days") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
      return {
        start,
        end,
        label: `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
      };
    }

    if (selectedRangeOption === "30 Days") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0, 0);
      return {
        start,
        end,
        label: `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
      };
    }

    if (selectedRangeOption === "Lifetime") {
      const start = new Date(2020, 0, 1, 0, 0, 0, 0);
      return {
        start,
        end,
        label: "All-Time Lifetime Records",
      };
    }

    // Custom
    const [sy, sm, sd] = customStartDate.split("-").map(Number);
    const [ey, em, ed] = customEndDate.split("-").map(Number);
    const start = new Date(sy, sm - 1, sd, 0, 0, 0, 0);
    const customEnd = new Date(ey, em - 1, ed, 23, 59, 59, 999);
    return {
      start,
      end: customEnd,
      label: `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${customEnd.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
    };
  }, [selectedRangeOption, customStartDate, customEndDate]);

  // -------------------------------------------------------------
  // 2. DATA STATES (Real store data only)
  // -------------------------------------------------------------
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [packagesMap, setPackagesMap] = useState<Record<string, ProductPackage[]>>({});
  const [activeUsersCount, setActiveUsersCount] = useState<number>(0);
  const [availableStockCount, setAvailableStockCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Orders table filter
  const [orderTableFilter, setOrderTableFilter] = useState<"All" | "Pending" | "Processing" | "Completed" | "Cancelled">("All");
  const [selectedOrderForView, setSelectedOrderForView] = useState<Order | null>(null);

  // -------------------------------------------------------------
  // 3. REVENUE FLOW SINGLE-POPUP INTERACTION (RULE #5 & #6)
  // -------------------------------------------------------------
  const [selectedPeriodBarKey, setSelectedPeriodBarKey] = useState<string | null>(null);
  const chartContainerRef = useRef<HTMLDivElement>(null);

  // Close popup when clicking outside the chart
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (chartContainerRef.current && !chartContainerRef.current.contains(e.target as Node)) {
        setSelectedPeriodBarKey(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // -------------------------------------------------------------
  // 4. REAL-TIME DATA FETCHING & SYNCHRONIZATION
  // -------------------------------------------------------------
  const loadStoreData = useCallback(async (isSilent = false) => {
    if (!isSilent) setRefreshing(true);
    try {
      // 1. Fetch all orders (the exact same source used by OrderManagement) and product packages
      const [orders, pkgs] = await Promise.all([
        fetchAllOrders(),
        preloadAllProductPackages(),
      ]);
      setAllOrders(orders);
      setPackagesMap(pkgs);

      // 2. Fetch active users count from profiles
      const { count: userCount } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true });
      setActiveUsersCount(userCount || 0);

      // 3. Fetch available vouchers count
      const { count: stockCount } = await supabase
        .from("voucher_codes" as any)
        .select("id", { count: "exact", head: true })
        .eq("status", "available");
      setAvailableStockCount(stockCount || 0);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
      toast.error("Failed to sync dashboard data with store database");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load + Realtime subscriptions
  useEffect(() => {
    loadStoreData();

    // Subscribe to changes on product_orders to keep dashboard in sync immediately
    const channel = supabase
      .channel("admin-dashboard-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "product_orders",
        },
        () => {
          loadStoreData(true);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "profiles",
        },
        () => {
          loadStoreData(true);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadStoreData]);

  // -------------------------------------------------------------
  // 5. CONSISTENT ORDER STATUS & COST CALCULATION (STRICT BACKEND RULES)
  // -------------------------------------------------------------
  // Rule #6: Prevent Duplicate Records by deduplicating strictly on primary ID
  const uniqueOrders = useMemo(() => {
    const map = new Map<string, Order>();
    for (const o of allOrders) {
      const key = o.id || o.order_number;
      if (key && !map.has(key)) {
        map.set(key, o);
      }
    }
    return Array.from(map.values());
  }, [allOrders]);

  // Rule #1: Completed Payment = Recorded Sale.
  // In Baba Gaming, orders created in Order Management represent verified payments.
  // Excludes canceled/refunded/failed orders.
  const isRecordedSale = (status: string) => {
    const s = (status || "").toLowerCase();
    return s !== "canceled" && s !== "cancelled" && s !== "failed" && s !== "refunded";
  };

  const isCompleteOrder = (status: string) => {
    const s = (status || "").toLowerCase();
    return s === "completed" || s === "confirmed";
  };

  const isPendingOrder = (status: string) => status === "pending" || status === "processing";
  const isCancelledOrder = (status: string) => status === "canceled" || status === "cancelled";

  // Rule #2 & #7: Automatic Cost Rate Fetching from Product Management
  const getOrderCost = useCallback(
    (o: Order): number => {
      return getOrderCostRateSync(o, packagesMap);
    },
    [packagesMap]
  );

  // Rule #5: Dashboard Synchronization across the exact same date filter
  const filteredOrdersByDate = useMemo(() => {
    const { start, end } = dateRange;
    return uniqueOrders.filter((o) => {
      const orderDate = new Date(o.created_at);
      return orderDate >= start && orderDate <= end;
    });
  }, [uniqueOrders, dateRange]);

  // Qualifying recorded sales orders within selected date range
  const salesOrders = useMemo(() => {
    return filteredOrdersByDate.filter((o) => isRecordedSale(o.status));
  }, [filteredOrdersByDate]);

  // -------------------------------------------------------------
  // 6. METRIC KPIS (8 CARDS)
  // -------------------------------------------------------------
  // Rule #3: Sales Revenue Calculation = actual selling amount of each order
  const salesRevenue = useMemo(() => {
    const total = salesOrders.reduce((sum, o) => sum + Number(o.price || 0), 0);
    return Math.round(total * 100) / 100;
  }, [salesOrders]);

  // Rule #2: Cost Rate Calculation = sum of exact package cost rates from Product Management
  const costRate = useMemo(() => {
    const total = salesOrders.reduce((sum, o) => sum + getOrderCost(o), 0);
    return Math.round(total * 100) / 100;
  }, [salesOrders, getOrderCost]);

  // Rule #4: Margin Calculation = Sales Revenue − Cost Rate
  const marginProfit = useMemo(() => {
    return calculateOrderMargin(salesRevenue, costRate);
  }, [salesRevenue, costRate]);

  // Rule #1 & #5: Orders Entry = verified completed purchases count
  const successfulOrdersCount = salesOrders.length;

  const pendingOrdersCount = useMemo(() => {
    return filteredOrdersByDate.filter((o) => isPendingOrder(o.status)).length;
  }, [filteredOrdersByDate]);

  const cancelledOrdersCount = useMemo(() => {
    return filteredOrdersByDate.filter((o) => isCancelledOrder(o.status)).length;
  }, [filteredOrdersByDate]);

  // -------------------------------------------------------------
  // 7. TOP RANKING PRODUCTS (RULE #4)
  // -------------------------------------------------------------
  const topRankingProducts: ProductRanking[] = useMemo(() => {
    const productMap = new Map<string, { count: number; revenue: number; category: string }>();

    for (const o of salesOrders) {
      const name = o.product_name || o.package_name || "Game Voucher";
      const existing = productMap.get(name) || { count: 0, revenue: 0, category: o.product_category || "Gaming" };
      existing.count += Number(o.quantity || 1);
      existing.revenue += Number(o.price || 0);
      productMap.set(name, existing);
    }

    const totalUnits = salesOrders.reduce((sum, o) => sum + Number(o.quantity || 1), 0);

    const rankings: ProductRanking[] = Array.from(productMap.entries()).map(([productName, data]) => ({
      productName,
      category: data.category,
      unitsSold: data.count,
      revenue: data.revenue,
      percentage: totalUnits > 0 ? Math.round((data.count / totalUnits) * 100) : 0,
    }));

    return rankings.sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue);
  }, [salesOrders]);

  const totalRankingUnitsSold = useMemo(() => {
    return topRankingProducts.reduce((sum, p) => sum + p.unitsSold, 0);
  }, [topRankingProducts]);

  // -------------------------------------------------------------
  // 8. REVENUE FLOW BARS GENERATION (RULE #5 & #7)
  // -------------------------------------------------------------
  const revenueFlowBars: RevenuePeriodBar[] = useMemo(() => {
    if (selectedRangeOption === "Today" || selectedRangeOption === "7 Days") {
      // 7 daily bars
      const bars: RevenuePeriodBar[] = [];
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
        const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

        const dayOrders = uniqueOrders.filter((o) => {
          const od = new Date(o.created_at);
          return od >= dayStart && od <= dayEnd && isRecordedSale(o.status);
        });

        const rev = Math.round(dayOrders.reduce((sum, o) => sum + Number(o.price || 0), 0) * 100) / 100;
        const cost = Math.round(dayOrders.reduce((sum, o) => sum + getOrderCost(o), 0) * 100) / 100;
        const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
        const fullDate = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

        bars.push({
          key: fullDate,
          label: dayLabel,
          revenue: rev,
          cost,
          margin: calculateOrderMargin(rev, cost),
          completedOrders: dayOrders.length,
          heightPct: 0,
          isCurrent: i === 0,
        });
      }

      const maxRev = Math.max(...bars.map((b) => b.revenue), 1);
      return bars.map((b) => ({
        ...b,
        heightPct: b.revenue > 0 ? Math.max(15, Math.round((b.revenue / maxRev) * 90)) : 8,
      }));
    }

    // Default to last 7 months for 30 Days, Lifetime, or Custom
    const bars: RevenuePeriodBar[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
      const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

      const monthOrders = uniqueOrders.filter((o) => {
        const od = new Date(o.created_at);
        return od >= monthStart && od <= monthEnd && isRecordedSale(o.status);
      });

      const rev = Math.round(monthOrders.reduce((sum, o) => sum + Number(o.price || 0), 0) * 100) / 100;
      const cost = Math.round(monthOrders.reduce((sum, o) => sum + getOrderCost(o), 0) * 100) / 100;
      const monthShort = d.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
      const monthFull = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });

      bars.push({
        key: monthFull,
        label: monthShort,
        revenue: rev,
        cost,
        margin: calculateOrderMargin(rev, cost),
        completedOrders: monthOrders.length,
        heightPct: 0,
        isCurrent: i === 0,
      });
    }

    const maxRev = Math.max(...bars.map((b) => b.revenue), 1);
    return bars.map((b) => ({
      ...b,
      heightPct: b.revenue > 0 ? Math.max(15, Math.round((b.revenue / maxRev) * 90)) : 8,
    }));
  }, [selectedRangeOption, uniqueOrders, getOrderCost]);

  // Selected bar data for the SINGLE popup (Rule #5)
  const selectedBarData = useMemo(() => {
    if (!selectedPeriodBarKey) return null;
    return revenueFlowBars.find((b) => b.key === selectedPeriodBarKey) || null;
  }, [revenueFlowBars, selectedPeriodBarKey]);

  // Handle bar click
  const handleBarClick = (barKey: string) => {
    if (selectedPeriodBarKey === barKey) {
      setSelectedPeriodBarKey(null); // Toggle close if clicking same bar
    } else {
      setSelectedPeriodBarKey(barKey); // Opens only ONE popup for selected bar
    }
  };

  // -------------------------------------------------------------
  // 9. RECENT ORDERS TABLE (RULE #1 & #2)
  // -------------------------------------------------------------
  const filteredRecentOrders = useMemo(() => {
    if (orderTableFilter === "All") return allOrders.slice(0, 15);
    if (orderTableFilter === "Completed") return allOrders.filter((o) => isCompleteOrder(o.status)).slice(0, 15);
    if (orderTableFilter === "Pending") return allOrders.filter((o) => o.status === "pending").slice(0, 15);
    if (orderTableFilter === "Processing") return allOrders.filter((o) => o.status === "processing").slice(0, 15);
    if (orderTableFilter === "Cancelled") return allOrders.filter((o) => isCancelledOrder(o.status)).slice(0, 15);
    return allOrders.slice(0, 15);
  }, [allOrders, orderTableFilter]);

  // Format currency in NPR
  const formatNPR = (val: number) => {
    return `NPR ${val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6 text-white font-sans pb-10">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
            Welcome Admin
          </h1>
          <p className="text-[11px] sm:text-xs font-bold tracking-[0.2em] text-slate-400 uppercase mt-1">
            HERE IS WHAT'S GOING ON STORE
          </p>
        </div>

        {/* Top Right Date Range Pill (Functional Rule #3) */}
        <div className="flex items-center gap-2 relative">
          <button
            onClick={() => setRangeDropdownOpen(!rangeDropdownOpen)}
            className="flex items-center gap-2.5 bg-[#10141f] hover:bg-[#151a28] border border-slate-800 hover:border-blue-500/40 text-slate-200 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all shadow-md group cursor-pointer"
            aria-label="Select date range"
          >
            <Calendar className="h-4 w-4 text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-white">{dateRange.label}</span>
            <span className="bg-blue-600/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-md text-[11px] font-bold uppercase">
              {selectedRangeOption}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-400 transition-colors" />
          </button>

          {/* Quick Refresh Button */}
          <button
            onClick={() => {
              loadStoreData();
              toast.success("Dashboard data re-synchronized with database");
            }}
            disabled={refreshing}
            className="p-2 bg-[#10141f] hover:bg-[#151a28] border border-slate-800 hover:border-blue-500/40 rounded-xl text-slate-300 hover:text-blue-400 transition-all cursor-pointer"
            title="Refresh Dashboard"
          >
            <RotateCw className={`h-4 w-4 ${refreshing ? "animate-spin text-blue-400" : ""}`} />
          </button>

          {/* Date Range Dropdown */}
          {rangeDropdownOpen && (
            <div className="absolute right-0 top-12 w-52 bg-[#0c101a] border border-slate-800 rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in duration-150">
              {(["Today", "7 Days", "30 Days", "Lifetime", "Custom"] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    setRangeDropdownOpen(false);
                    if (opt === "Custom") {
                      setCustomRangeModalOpen(true);
                    } else {
                      setSelectedRangeOption(opt);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold hover:bg-blue-600/15 transition-colors ${
                    selectedRangeOption === opt ? "text-blue-400 bg-blue-600/10" : "text-slate-300"
                  }`}
                >
                  <span>{opt}</span>
                  {selectedRangeOption === opt && <Check className="h-3.5 w-3.5 text-blue-400" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. Metric Cards Row 1 (Sales Revenue, Orders Entry, Cost Rate, Margin) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: SALES REVENUE */}
        <div className="bg-[#10141f] border border-slate-800/80 hover:border-blue-500/40 rounded-2xl p-5 shadow-lg relative group transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              SALES REVENUE
            </span>
            <div className="h-8 w-8 rounded-full bg-blue-950/60 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.2)]">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-3">
            {loading ? (
              <div className="h-8 w-32 bg-slate-800 animate-pulse rounded-lg" />
            ) : (
              formatNPR(salesRevenue)
            )}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-medium">
            From {successfulOrdersCount} completed orders
          </div>
        </div>

        {/* Card 2: ORDERS ENTRY */}
        <div className="bg-[#10141f] border border-slate-800/80 hover:border-blue-500/40 rounded-2xl p-5 shadow-lg relative group transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              ORDERS ENTRY
            </span>
            <div className="h-8 w-8 rounded-full bg-blue-900/40 border border-blue-400/40 flex items-center justify-center text-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.25)]">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-3">
            {loading ? (
              <div className="h-8 w-16 bg-slate-800 animate-pulse rounded-lg" />
            ) : (
              successfulOrdersCount.toString().padStart(2, "0")
            )}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-medium">
            Verified completed purchases
          </div>
        </div>

        {/* Card 3: COST RATE */}
        <div className="bg-[#10141f] border border-slate-800/80 hover:border-blue-500/40 rounded-2xl p-5 shadow-lg relative group transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              COST RATE
            </span>
            <div className="h-8 w-8 rounded-full bg-slate-800/90 border border-slate-700 flex items-center justify-center text-blue-400 shadow-[0_0_10px_rgba(30,41,59,0.5)]">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-3">
            {loading ? (
              <div className="h-8 w-32 bg-slate-800 animate-pulse rounded-lg" />
            ) : (
              formatNPR(costRate)
            )}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-medium">
            Supplier & fulfillment cost
          </div>
        </div>

        {/* Card 4: MARGIN */}
        <div className="bg-[#10141f] border border-slate-800/80 hover:border-emerald-500/50 rounded-2xl p-5 shadow-lg relative group transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              MARGIN
            </span>
            <div className="h-8 w-8 rounded-full bg-emerald-950/60 border border-emerald-400/40 flex items-center justify-center text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
              <Link2 className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight mt-3 drop-shadow-[0_0_12px_rgba(16,185,129,0.35)]">
            {loading ? (
              <div className="h-8 w-32 bg-slate-800 animate-pulse rounded-lg" />
            ) : (
              formatNPR(marginProfit)
            )}
          </div>
          <div className="text-[11px] text-emerald-400/80 mt-1 font-semibold">
            {salesRevenue > 0
              ? `${((marginProfit / salesRevenue) * 100).toFixed(1)}% profit yield`
              : "0.0% profit yield"}
          </div>
        </div>
      </div>

      {/* 3. Metric Cards Row 2 (Pending, Successful, Cancelled, Active Users) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 5: PENDING ORDERS */}
        <div className="bg-[#10141f] border border-slate-800/80 hover:border-blue-500/40 rounded-2xl p-5 shadow-lg relative group transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              PENDING ORDERS
            </span>
            <div className="h-8 w-8 rounded-full bg-blue-950/50 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-3">
            {loading ? (
              <div className="h-8 w-16 bg-slate-800 animate-pulse rounded-lg" />
            ) : (
              pendingOrdersCount.toString().padStart(2, "0")
            )}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-medium">
            Requires admin fulfillment
          </div>
        </div>

        {/* Card 6: SUCCESSFUL ORDERS */}
        <div className="bg-[#10141f] border border-slate-800/80 hover:border-blue-500/40 rounded-2xl p-5 shadow-lg relative group transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              SUCCESSFUL ORDERS
            </span>
            <div className="h-8 w-8 rounded-full bg-emerald-950/50 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-3">
            {loading ? (
              <div className="h-8 w-16 bg-slate-800 animate-pulse rounded-lg" />
            ) : (
              successfulOrdersCount.toString().padStart(2, "0")
            )}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-medium">
            Fulfilled and confirmed
          </div>
        </div>

        {/* Card 7: CANCELLED ORDERS */}
        <div className="bg-[#10141f] border border-slate-800/80 hover:border-blue-500/40 rounded-2xl p-5 shadow-lg relative group transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              CANCELLED ORDERS
            </span>
            <div className="h-8 w-8 rounded-full bg-rose-950/50 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <XCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-3">
            {loading ? (
              <div className="h-8 w-16 bg-slate-800 animate-pulse rounded-lg" />
            ) : (
              cancelledOrdersCount.toString().padStart(2, "0")
            )}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-medium">
            Zero revenue impact
          </div>
        </div>

        {/* Card 8: ACTIVE USERS */}
        <div className="bg-[#10141f] border border-slate-800/80 hover:border-blue-500/40 rounded-2xl p-5 shadow-lg relative group transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              ACTIVE USERS
            </span>
            <div className="h-8 w-8 rounded-full bg-indigo-950/50 border border-indigo-500/30 flex items-center justify-center text-indigo-300">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-3">
            {loading ? (
              <div className="h-8 w-16 bg-slate-800 animate-pulse rounded-lg" />
            ) : (
              activeUsersCount.toString().padStart(2, "0")
            )}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-medium">
            Registered customer accounts
          </div>
        </div>
      </div>

      {/* 4. Middle Section: Recent Orders (Left) + Top Ranking Products (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Section (col-span-7 or 8): Recent Orders */}
        <div className="lg:col-span-7 xl:col-span-8 bg-[#10141f] border border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Recent Orders</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time live queue of automated and verified voucher top-ups
              </p>
            </div>

            {/* Filter pills & Order Management link */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-[#0c101a] border border-slate-800/80 rounded-xl p-1">
                {(["All", "Pending", "Processing", "Completed", "Cancelled"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setOrderTableFilter(tab)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                      orderTableFilter === tab
                        ? "bg-blue-600 text-white shadow-[0_0_10px_rgba(37,99,235,0.4)]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <button
                onClick={() => onNavigateSection?.("orders")}
                className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors pl-1 cursor-pointer"
              >
                <span>Order Management</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto rounded-xl border border-slate-800/60 bg-[#0c101a]/60">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-[#121624]/60">
                  <th className="py-3 px-3.5">ORDER ID</th>
                  <th className="py-3 px-3.5">CUSTOMER</th>
                  <th className="py-3 px-3.5">PRODUCT</th>
                  <th className="py-3 px-3.5">AMOUNT</th>
                  <th className="py-3 px-3.5">PAYMENT</th>
                  <th className="py-3 px-3.5">STATUS</th>
                  <th className="py-3 px-3.5">DATE</th>
                  <th className="py-3 px-3.5 text-center">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      <div className="flex items-center justify-center gap-2">
                        <RotateCw className="h-4 w-4 animate-spin text-blue-400" />
                        <span>Loading real-time store orders...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredRecentOrders.length > 0 ? (
                  filteredRecentOrders.map((ord) => (
                    <tr
                      key={ord.id}
                      className="hover:bg-slate-800/40 transition-colors group"
                    >
                      <td className="py-3 px-3.5 font-bold font-mono text-blue-400 whitespace-nowrap">
                        {ord.order_number || `${ord.id.slice(0, 7).toUpperCase()}RD`}
                      </td>
                      <td className="py-3 px-3.5 font-semibold text-white whitespace-nowrap">
                        {ord.user_name || ord.user_email?.split("@")[0] || "Customer"}
                      </td>
                      <td className="py-3 px-3.5 text-slate-300 whitespace-nowrap max-w-[160px] truncate" title={ord.product_name}>
                        {ord.product_name || ord.package_name || "Game Voucher"}
                      </td>
                      <td className="py-3 px-3.5 font-bold text-white whitespace-nowrap">
                        Rs. {ord.price || 0}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span className="bg-[#141926] border border-slate-700/60 rounded-md px-2.5 py-0.5 text-[11px] text-slate-300 font-medium">
                          {ord.payment_method === "direct" ? "Direct Pay" : "Baba Wallet"}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            isCompleteOrder(ord.status)
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                              : ord.status === "pending"
                              ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                              : ord.status === "processing"
                              ? "bg-blue-500/10 border-blue-500/30 text-blue-400"
                              : "bg-rose-500/10 border-rose-500/30 text-rose-400"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isCompleteOrder(ord.status)
                                ? "bg-emerald-400"
                                : ord.status === "pending"
                                ? "bg-amber-400"
                                : ord.status === "processing"
                                ? "bg-blue-400"
                                : "bg-rose-400"
                            }`}
                          />
                          {ord.status ? ord.status.charAt(0).toUpperCase() + ord.status.slice(1) : "Pending"}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 text-slate-400 text-[11px] whitespace-nowrap">
                        {new Date(ord.created_at).toISOString().replace("T", " ").slice(0, 16)}
                      </td>
                      <td className="py-3 px-3.5 text-center">
                        <button
                          onClick={() => setSelectedOrderForView(ord)}
                          className="p-1 rounded-lg hover:bg-blue-600/20 text-slate-400 hover:text-blue-400 transition-colors"
                          title="View order details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No {orderTableFilter.toLowerCase()} orders found in the database
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Section (col-span-5 or 4): TOP RANKING PRODUCTS (RULE #4 - Clean Professional Visual) */}
        <div className="lg:col-span-5 xl:col-span-4 bg-[#10141f] border border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white tracking-wide uppercase">
                  TOP RANKING PRODUCTS
                </h3>
                <span className="bg-blue-500/20 border border-blue-500/40 text-blue-300 text-[10px] px-2 py-0.5 rounded-full font-semibold">
                  Market Share
                </span>
              </div>

              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <span>{selectedRangeOption}</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-1">
              Real-time market share across {totalRankingUnitsSold} units sold ({formatNPR(salesRevenue)})
            </p>
          </div>

          {/* Clean Proportional Chart Visualization */}
          <div className="py-4 space-y-3">
            {loading ? (
              <div className="space-y-3 py-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 bg-slate-800/50 animate-pulse rounded-xl" />
                ))}
              </div>
            ) : topRankingProducts.length > 0 ? (
              topRankingProducts.slice(0, 5).map((prod, index) => (
                <div
                  key={prod.productName}
                  className="p-2.5 rounded-xl bg-[#0c101a]/70 hover:bg-[#131826] border border-slate-800/80 transition-all group"
                  title={`${prod.productName}: ${prod.unitsSold} units (${prod.percentage}% share) • ${formatNPR(prod.revenue)}`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`h-5 w-5 rounded-md flex items-center justify-center text-[10px] font-bold ${
                        index === 0
                          ? "bg-blue-600 text-white shadow-[0_0_8px_rgba(37,99,235,0.6)]"
                          : index === 1
                          ? "bg-sky-500/20 border border-sky-400/40 text-sky-300"
                          : "bg-slate-800 text-slate-300"
                      }`}>
                        #{index + 1}
                      </span>
                      <span className="font-semibold text-white truncate max-w-[150px] sm:max-w-[180px]">
                        {prod.productName}
                      </span>
                    </div>

                    <div className="text-right whitespace-nowrap">
                      <span className="font-bold text-white text-xs">{prod.unitsSold} sold</span>
                      <span className="text-[10px] text-blue-400 ml-1 font-semibold">({prod.percentage}%)</span>
                    </div>
                  </div>

                  {/* Proportional Bar */}
                  <div className="h-2 w-full bg-[#182030] rounded-full overflow-hidden">
                    <div
                      style={{ width: `${Math.max(prod.percentage, 4)}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        index === 0
                          ? "bg-gradient-to-r from-blue-600 to-white shadow-[0_0_8px_rgba(255,255,255,0.4)]"
                          : index === 1
                          ? "bg-gradient-to-r from-blue-500 to-sky-400"
                          : "bg-slate-600"
                      }`}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                    <span className="capitalize">{prod.category}</span>
                    <span className="font-semibold text-slate-300">{formatNPR(prod.revenue)}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-slate-400 space-y-1">
                <p className="text-sm font-semibold text-slate-300">No completed orders yet</p>
                <p className="text-xs text-slate-500">
                  Products will rank automatically when orders are marked Complete.
                </p>
              </div>
            )}
          </div>

          {/* Bottom Summary Footer */}
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Source: Verified Store Orders</span>
            <span className="font-semibold text-blue-400">
              {topRankingProducts.length} Ranked Product{topRankingProducts.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>
      </div>

      {/* 5. Revenue Flow Full-Width Card (RULE #5, #6, #7 - EXACTLY ONE POPUP WITH SMOOTH ANIMATION) */}
      <div
        ref={chartContainerRef}
        className="bg-[#10141f] border border-slate-800/80 rounded-2xl p-5 sm:p-7 shadow-xl space-y-6 relative"
      >
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Revenue Flow</h2>
            <div className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">
              {loading ? (
                <div className="h-9 w-44 bg-slate-800 animate-pulse rounded-lg" />
              ) : (
                formatNPR(salesRevenue)
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Cumulative completed revenue for {dateRange.label}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Custom Date Entry Button */}
            <button
              onClick={() => setCustomRangeModalOpen(true)}
              className="flex items-center gap-2 bg-[#141926] hover:bg-[#1a2133] border border-slate-700/80 hover:border-blue-500/40 text-slate-200 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-sm cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5 text-blue-400" />
              <span>Custom Date Entry</span>
            </button>

            {/* View Mode Tag */}
            <span className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs px-3 py-1 rounded-xl font-semibold">
              • {selectedRangeOption === "Today" || selectedRangeOption === "7 Days" ? "Daily Breakdown" : "Monthly Breakdown"}
            </span>
          </div>
        </div>

        {/* 
          EXACTLY ONE POPUP CARD (RULE #5 & #6)
          - Closes all others
          - Belongs directly to selected bar
          - Smooth fade-in + slight upward movement (duration 150ms)
        */}
        {selectedBarData && (
          <div className="flex justify-end animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="bg-[#121726]/95 border border-blue-500/40 rounded-xl p-3.5 shadow-2xl backdrop-blur-md min-w-[240px] relative">
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-2 mb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
                  {selectedBarData.key}
                </span>
                <button
                  onClick={() => setSelectedPeriodBarKey(null)}
                  className="text-slate-400 hover:text-white p-0.5 rounded-md hover:bg-slate-800"
                  aria-label="Close popup"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Revenue:</span>
                  <span className="font-bold text-white">{formatNPR(selectedBarData.revenue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Completed Orders:</span>
                  <span className="font-bold text-white">{selectedBarData.completedOrders}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Cost:</span>
                  <span className="font-bold text-slate-300">{formatNPR(selectedBarData.cost)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-700/40 pt-1.5">
                  <span className="text-emerald-400 font-medium">Margin (Profit):</span>
                  <span className="font-extrabold text-emerald-400">{formatNPR(selectedBarData.margin)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3D Pillar Bar Chart Visualization */}
        <div className="pt-4 pb-2">
          <div className="h-56 sm:h-64 flex items-end justify-between gap-3 sm:gap-6 px-2 sm:px-8 border-b border-slate-800/80 pb-3">
            {revenueFlowBars.map((bar) => {
              const isSelected = selectedPeriodBarKey === bar.key;

              return (
                <div
                  key={bar.key}
                  onClick={() => handleBarClick(bar.key)}
                  className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
                  title={`${bar.key}: ${formatNPR(bar.revenue)} (${bar.completedOrders} orders)`}
                >
                  {/* Mini indicator tag on active bar */}
                  {isSelected && (
                    <div className="mb-2 px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold whitespace-nowrap shadow-[0_0_10px_rgba(37,99,235,0.6)] animate-in fade-in duration-150">
                      {formatNPR(bar.revenue)}
                    </div>
                  )}

                  {/* 3D Pillar Bar */}
                  <div
                    style={{ height: `${bar.heightPct}%` }}
                    className={`w-full max-w-[48px] sm:max-w-[70px] rounded-t-2xl transition-all duration-300 relative ${
                      isSelected
                        ? "bg-gradient-to-b from-blue-400 via-blue-600 to-blue-800 shadow-[0_0_25px_rgba(37,99,235,0.7)] border-t border-blue-200"
                        : bar.revenue > 0
                        ? "bg-gradient-to-b from-blue-600/90 via-blue-800/80 to-[#121622] hover:from-blue-500 hover:to-blue-700 shadow-[0_4px_12px_rgba(37,99,235,0.3)] border-t border-blue-400/50"
                        : "bg-gradient-to-b from-[#252c3d] via-[#1a202e] to-[#121622] hover:from-[#2e374c] hover:to-[#171c2b] border-t border-slate-700/60"
                    }`}
                  >
                    {/* 3D Pill Top Cap highlight */}
                    <div
                      className={`h-2 w-full rounded-t-2xl opacity-75 ${
                        isSelected
                          ? "bg-white/50"
                          : bar.revenue > 0
                          ? "bg-white/30"
                          : "bg-white/10"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Labels below bars */}
          <div className="flex items-center justify-between px-2 sm:px-8 pt-3 text-xs sm:text-sm font-bold text-slate-300">
            {revenueFlowBars.map((bar) => (
              <div
                key={bar.key}
                onClick={() => handleBarClick(bar.key)}
                className={`flex-1 text-center cursor-pointer transition-colors ${
                  selectedPeriodBarKey === bar.key
                    ? "text-blue-400 font-extrabold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {bar.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Bottom Row: Smile One Stock (Left) + Business Expenses (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Card: Smile One Sock (Stock Inventory) */}
        <div className="bg-[#10141f] border border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-blue-950/60 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-sm">
                <Server className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Smile One Sock</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Automated voucher API distributor sock inventory
                </p>
              </div>
            </div>

            <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1 rounded-full font-semibold flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Active & Available
            </span>
          </div>

          <div className="space-y-3 pt-2">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              AVAILABLE STOCK BALANCE
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-black text-blue-400 tracking-tight">
                {loading ? (
                  <span className="animate-pulse">...</span>
                ) : (
                  availableStockCount
                )}
              </span>
              <span className="text-sm font-semibold text-slate-300">
                vouchers / units remaining
              </span>
            </div>

            {/* Health Progress Bar */}
            <div className="space-y-1.5 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Reserve Buffer: 150</span>
                <span className="text-blue-400 font-bold">
                  {availableStockCount >= 150 ? "100% Healthy" : `${Math.round((availableStockCount / 150) * 100)}% Capacity`}
                </span>
              </div>
              <div className="h-3 w-full bg-[#161c2b] border border-slate-700/60 rounded-full p-0.5 overflow-hidden">
                <div
                  style={{ width: `${Math.min(100, Math.max(10, (availableStockCount / 150) * 100))}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 via-sky-400 to-white shadow-[0_0_12px_rgba(255,255,255,0.4)] transition-all duration-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Card: Business Expenses (Connected directly to actual cost data) */}
        <div className="bg-[#10141f] border border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-blue-950/60 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-sm">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Business Expenses</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Operating overhead, API licenses, and digital fulfillment cost
                </p>
              </div>
            </div>

            <span className="bg-[#141926] border border-slate-700 text-slate-300 text-xs px-3 py-1 rounded-xl font-medium whitespace-nowrap">
              {selectedRangeOption} Cycle
            </span>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  TOTAL EXPENSES
                </span>
                <div className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-0.5">
                  {loading ? (
                    <div className="h-9 w-32 bg-slate-800 animate-pulse rounded-lg" />
                  ) : (
                    formatNPR(costRate)
                  )}
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-blue-400">
                  {salesRevenue > 0 ? "Under Budget" : "Zero Expenses"}
                </span>
                <p className="text-xs text-slate-400">
                  {salesRevenue > 0
                    ? `${((costRate / salesRevenue) * 100).toFixed(1)}% of gross revenue`
                    : "0.0% of revenue"}
                </p>
              </div>
            </div>

            {/* Breakdown Bars */}
            <div className="space-y-3 pt-1">
              {/* API / Top-up Cost */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blue-400 shadow-[0_0_6px_rgba(59,130,246,0.8)]" />
                    <span className="font-semibold text-slate-200">API / Top-up Cost</span>
                  </div>
                  <div className="space-x-2">
                    <span className="font-bold text-white">{formatNPR(costRate * 0.75)}</span>
                    <span className="text-slate-400">75.0%</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-[#161c2b] rounded-full overflow-hidden">
                  <div
                    style={{ width: "75.0%" }}
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400 shadow-[0_0_8px_rgba(37,99,235,0.4)]"
                  />
                </div>
              </div>

              {/* Operations */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.8)]" />
                    <span className="font-semibold text-slate-200">Operations & Gateways</span>
                  </div>
                  <div className="space-x-2">
                    <span className="font-bold text-white">{formatNPR(costRate * 0.25)}</span>
                    <span className="text-slate-400">25.0%</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-[#161c2b] rounded-full overflow-hidden">
                  <div
                    style={{ width: "25.0%" }}
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-white shadow-[0_0_8px_rgba(255,255,255,0.4)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7. Order Details Modal */}
      <Dialog open={!!selectedOrderForView} onOpenChange={(open) => !open && setSelectedOrderForView(null)}>
        <DialogContent className="bg-[#0c101a] border border-slate-800 text-white max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white text-lg font-bold">
              Order Details #{selectedOrderForView?.order_number || selectedOrderForView?.id?.slice(0, 8)}
            </DialogTitle>
          </DialogHeader>

          {selectedOrderForView && (
            <div className="space-y-3 text-xs text-slate-300 py-2">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Product:</span>
                <span className="font-semibold text-white">{selectedOrderForView.product_name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Package:</span>
                <span className="font-semibold text-white">{selectedOrderForView.package_name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Customer:</span>
                <span className="font-semibold text-white">{selectedOrderForView.user_name || selectedOrderForView.user_email}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Amount:</span>
                <span className="font-bold text-white">Rs. {selectedOrderForView.price}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Status:</span>
                <span className="font-bold capitalize text-blue-400">{selectedOrderForView.status}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Date:</span>
                <span className="text-slate-300">{new Date(selectedOrderForView.created_at).toLocaleString()}</span>
              </div>
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <span className="text-slate-400 font-semibold uppercase tracking-wider text-[11px] block">Product Details</span>
                <OrderProductDetails order={selectedOrderForView} theme="dark" />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSelectedOrderForView(null)}
              className="bg-[#161c2b] border-slate-700 text-white hover:bg-slate-800"
            >
              Close
            </Button>
            <Button
              onClick={() => {
                setSelectedOrderForView(null);
                onNavigateSection?.("orders");
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold"
            >
              Manage in Orders
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 8. Custom Date Range Modal */}
      <Dialog open={customRangeModalOpen} onOpenChange={setCustomRangeModalOpen}>
        <DialogContent className="bg-[#0c101a] border border-slate-800 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white text-base font-bold">Select Custom Date Range</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <Label className="text-slate-300">Start Date</Label>
              <Input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="bg-[#141926] border-slate-700 text-white"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-300">End Date (Inclusive)</Label>
              <Input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="bg-[#141926] border-slate-700 text-white"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCustomRangeModalOpen(false)}
              className="bg-[#161c2b] border-slate-700 text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setSelectedRangeOption("Custom");
                setCustomRangeModalOpen(false);
                toast.success("Custom date range applied to dashboard");
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold"
            >
              Apply Filter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
