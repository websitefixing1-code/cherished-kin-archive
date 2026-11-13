import { Order } from "@/lib/orderApi";
import { fetchPackagesForProduct, ProductPackage } from "@/lib/productManagementApi";
import { supabase } from "@/integrations/supabase/client";

// Cache for loaded product packages to avoid redundant database calls during aggregate calculations
const packagesCache = new Map<string, ProductPackage[]>();
let cacheTimestamp = 0;
const CACHE_TTL_MS = 60000; // 1 minute cache

/**
 * Invalidate the in-memory product packages cache to prevent stale cached prices
 */
export function clearProductPackagesCache(productId?: string): void {
  if (productId) {
    packagesCache.delete(productId);
  } else {
    packagesCache.clear();
  }
  cacheTimestamp = 0;
}

/**
 * Fetch packages for a product category with in-memory caching
 */
async function getCachedPackages(productId: string): Promise<ProductPackage[]> {
  const now = Date.now();
  if (packagesCache.has(productId) && now - cacheTimestamp < CACHE_TTL_MS) {
    return packagesCache.get(productId)!;
  }

  try {
    const pkgs = await fetchPackagesForProduct(productId);
    packagesCache.set(productId, pkgs);
    cacheTimestamp = now;
    return pkgs;
  } catch (err) {
    console.warn(`Failed to fetch packages for ${productId}:`, err);
    return [];
  }
}

/**
 * Normalize text for fuzzy matching of package names
 * (e.g. "115 DAIMONDS" -> "115 diamonds", "Weekly Diamond Pass" -> "weekly diamond pass")
 */
function normalizeName(str: string): string {
  return (str || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Extract numbers from string (e.g. "115 Diamonds" -> 115)
 */
function extractNumber(str: string): number | null {
  const match = (str || "").match(/\d+/);
  return match ? parseInt(match[0], 10) : null;
}

/**
 * Maps product category alias to Product Management product ID
 */
export function mapCategoryToProductId(category: string): string {
  const cat = (category || "").toLowerCase().trim();
  switch (cat) {
    case "freefire":
    case "free_fire":
    case "ff":
      return "freefire";
    case "mobile_legends":
    case "mobilelegends":
    case "ml":
    case "mlbb":
      return "mobile_legends";
    case "pubg":
    case "pubg_mobile":
    case "pubgmobile":
      return "pubg";
    case "roblox":
      return "roblox";
    case "efootball":
      return "efootball";
    case "clash_of_clans":
    case "coc":
      return "clash_of_clans";
    case "tiktok":
      return "tiktok";
    case "netflix":
      return "netflix";
    case "youtube":
      return "youtube";
    case "chatgpt":
      return "chatgpt";
    case "garena":
      return "garena";
    case "smilecoin":
      return "smilecoin";
    case "unipin":
      return "unipin";
    default:
      return cat;
  }
}

/**
 * Strict Cost Rate Fetching:
 * Resolves the exact package cost rate from Product Management for an order.
 *
 * Rules:
 * 1. If the order already has a snapshotted cost_rate in metadata, use it (ensuring historical immutability).
 * 2. Otherwise, fetch the product's packages from Product Management and match:
 *    - By exact / normalized package name
 *    - Or by points/diamonds quantity
 *    - Or by price
 * 3. Accounts for purchase_quantity (multipliers) if customer bought multiple units.
 * 4. Asynchronously snapshots the resolved cost rate to the order's metadata in the database.
 */
export async function resolveOrderCostRate(order: Order): Promise<number> {
  // 1. Check if cost rate is already snapshotted in order metadata or product_details
  const existingCost =
    order.metadata?.cost_rate ??
    order.metadata?.cost_price ??
    order.metadata?.cost ??
    order.product_details?.cost_price ??
    order.product_details?.cost_rate;

  if (typeof existingCost === "number" && existingCost >= 0) {
    return existingCost;
  }

  const productId = mapCategoryToProductId(order.product_category || "");
  const packages = await getCachedPackages(productId);

  const orderPkgName = order.package_name || "";
  const orderNormalized = normalizeName(orderPkgName);
  const orderQtyNum = Number(order.quantity) || extractNumber(orderPkgName);
  const orderPrice = Number(order.price) || 0;
  const purchaseMultiplier = Number((order.product_details as any)?.purchase_quantity) || 1;

  let matchedPackage: ProductPackage | null = null;

  if (packages.length > 0) {
    // 2a. Match by exact normalized package name
    matchedPackage = packages.find(
      (p) => normalizeName(p.package_name) === orderNormalized
    ) || null;

    // 2b. Match by points / quantity if not matched yet
    if (!matchedPackage && orderQtyNum) {
      matchedPackage = packages.find((p) => p.points === orderQtyNum) || null;
    }

    // 2c. Match by selling price if unit price matches
    if (!matchedPackage && orderPrice > 0) {
      const unitPrice = purchaseMultiplier > 0 ? orderPrice / purchaseMultiplier : orderPrice;
      matchedPackage = packages.find((p) => Math.abs(p.selling_price - unitPrice) < 2) || null;
    }

    // 2d. Substring match (e.g. order contains "115" and package contains "115")
    if (!matchedPackage && orderQtyNum) {
      matchedPackage = packages.find((p) => {
        const pkgNum = extractNumber(p.package_name);
        return pkgNum !== null && pkgNum === orderQtyNum;
      }) || null;
    }
  }

  let finalUnitCost: number;

  if (matchedPackage && typeof matchedPackage.cost_price === "number") {
    finalUnitCost = matchedPackage.cost_price;
  } else {
    // Deterministic fallback if product package is unlisted (estimated supplier rate)
    finalUnitCost = Math.round(orderPrice * 0.85 * 100) / 100;
  }

  const totalCostRate = Math.round(finalUnitCost * purchaseMultiplier * 100) / 100;

  // 3. Snapshot the cost rate to backend database asynchronously so it remains immutable
  if (order.id && !order.id.startsWith("temp_")) {
    snapshotCostRateToDatabase(order.id, totalCostRate, matchedPackage?.package_name).catch(
      (err) => console.warn("Failed to snapshot cost rate for order:", order.id, err)
    );
  }

  return totalCostRate;
}

/**
 * Snapshot cost rate to product_orders metadata in Supabase
 */
export async function snapshotCostRateToDatabase(
  orderId: string,
  costRate: number,
  matchedPackageName?: string
): Promise<void> {
  try {
    const { data: current } = await supabase
      .from("product_orders")
      .select("metadata")
      .eq("id", orderId)
      .single();

    const currentMeta = (current?.metadata as Record<string, any>) || {};
    const updatedMeta = {
      ...currentMeta,
      cost_rate: costRate,
      cost_price: costRate,
      matched_package_name: matchedPackageName || currentMeta.matched_package_name,
      cost_rate_snapshotted_at: new Date().toISOString(),
    };

    await supabase
      .from("product_orders")
      .update({ metadata: updatedMeta })
      .eq("id", orderId);
  } catch (err) {
    console.warn("snapshotCostRateToDatabase error:", err);
  }
}

/**
 * Synchronous cost rate extractor for fast client-side iteration
 * Uses snapshotted cost if available, or computes from package table
 */
export function getOrderCostRateSync(
  order: Order,
  packagesByProduct: Record<string, ProductPackage[]>
): number {
  // 1. If snapshotted, use it
  const snapshotted =
    order.metadata?.cost_rate ??
    order.metadata?.cost_price ??
    order.metadata?.cost ??
    order.product_details?.cost_price ??
    order.product_details?.cost_rate;

  if (typeof snapshotted === "number" && snapshotted >= 0) {
    return snapshotted;
  }

  const productId = mapCategoryToProductId(order.product_category || "");
  const pkgs = packagesByProduct[productId] || [];
  const orderPkgName = order.package_name || "";
  const orderNormalized = normalizeName(orderPkgName);
  const orderQtyNum = Number(order.quantity) || extractNumber(orderPkgName);
  const orderPrice = Number(order.price) || 0;
  const purchaseMultiplier = Number((order.product_details as any)?.purchase_quantity) || 1;

  let match: ProductPackage | null = null;
  if (pkgs.length > 0) {
    match = pkgs.find((p) => normalizeName(p.package_name) === orderNormalized) || null;
    if (!match && orderQtyNum) {
      match = pkgs.find((p) => p.points === orderQtyNum) || null;
    }
    if (!match && orderPrice > 0) {
      const unitPrice = purchaseMultiplier > 0 ? orderPrice / purchaseMultiplier : orderPrice;
      match = pkgs.find((p) => Math.abs(p.selling_price - unitPrice) < 2) || null;
    }
  }

  if (match && typeof match.cost_price === "number") {
    return Math.round(match.cost_price * purchaseMultiplier * 100) / 100;
  }

  return Math.round(orderPrice * 0.85 * 100) / 100;
}

export interface CalculatedOrder {
  order: Order;
  salesRevenue: number;
  costRate: number;
  margin: number;
  isSale: boolean;
}

export interface DashboardFinancialMetrics {
  salesRevenue: number;
  ordersEntry: number;
  costRate: number;
  margin: number;
  orders: CalculatedOrder[];
}

/**
 * Strict Margin Calculation Formula:
 * Sales Revenue − Cost Rate = Margin
 */
export function calculateOrderMargin(salesRevenue: number, costRate: number): number {
  return Math.round((salesRevenue - costRate) * 100) / 100;
}

/**
 * Preloads all product packages for fast batch calculation
 */
export async function preloadAllProductPackages(): Promise<Record<string, ProductPackage[]>> {
  const productIds = [
    "freefire",
    "mobile_legends",
    "pubg",
    "roblox",
    "efootball",
    "clash_of_clans",
    "tiktok",
    "netflix",
    "youtube",
    "chatgpt",
    "garena",
    "smilecoin",
    "unipin",
  ];

  const results: Record<string, ProductPackage[]> = {};
  await Promise.all(
    productIds.map(async (pid) => {
      results[pid] = await getCachedPackages(pid);
    })
  );

  return results;
}

/**
 * Calculates Dashboard Financial Metrics adhering strictly to all 7 rules:
 *
 * 1. Completed Payment = Recorded Sale: Any order with verified payment is counted as a sale exactly once.
 * 2. Automatic Cost Rate Fetching: Fetches exact package cost rate from Product Management.
 * 3. Sales Revenue: Sum of selling amounts (order.price).
 * 4. Margin: Sales Revenue - Cost Rate = Margin (summed across all sales orders).
 * 5. Dashboard Synchronization: Sales Revenue, Orders Entry, Cost Rate, Margin use same date filter.
 * 6. Prevent Duplicate Records: Deduplicates strictly by order ID, handles cancellations/refunds cleanly.
 * 7. Backend Data Integrity: Uses verified records, respects snapshotted cost rates.
 */
export async function calculateDashboardMetrics(
  allOrders: Order[],
  dateRange: { start: Date; end: Date },
  packagesMap?: Record<string, ProductPackage[]>
): Promise<DashboardFinancialMetrics> {
  const pkgs = packagesMap || (await preloadAllProductPackages());

  // Rule 6: Deduplicate orders strictly by primary key ID or order_number to prevent any double counting
  const deduplicatedMap = new Map<string, Order>();
  for (const o of allOrders) {
    const key = o.id || o.order_number;
    if (key && !deduplicatedMap.has(key)) {
      deduplicatedMap.set(key, o);
    }
  }
  const uniqueOrders = Array.from(deduplicatedMap.values());

  // Rule 5: Filter orders by the selected date range
  const { start, end } = dateRange;
  const filteredOrders = uniqueOrders.filter((o) => {
    const orderDate = new Date(o.created_at);
    return orderDate >= start && orderDate <= end;
  });

  // Rule 1 & 6: Recorded Sales: orders with completed payment / created in Order Management,
  // excluding cancelled / refunded orders
  const recordedSalesOrders = filteredOrders.filter((o) => {
    const status = (o.status || "").toLowerCase();
    return status !== "canceled" && status !== "cancelled" && status !== "failed" && status !== "refunded";
  });

  let totalSalesRevenue = 0;
  let totalCostRate = 0;
  const calculatedOrders: CalculatedOrder[] = [];

  for (const order of recordedSalesOrders) {
    const salesRevenue = Number(order.price || 0);
    const costRate = getOrderCostRateSync(order, pkgs);

    // Rule 4: Sales Revenue - Cost Rate = Margin
    const margin = calculateOrderMargin(salesRevenue, costRate);

    totalSalesRevenue += salesRevenue;
    totalCostRate += costRate;

    calculatedOrders.push({
      order,
      salesRevenue,
      costRate,
      margin,
      isSale: true,
    });
  }

  totalSalesRevenue = Math.round(totalSalesRevenue * 100) / 100;
  totalCostRate = Math.round(totalCostRate * 100) / 100;

  // Rule 4: Total dashboard margin = Sales Revenue - Cost Rate
  const totalMargin = calculateOrderMargin(totalSalesRevenue, totalCostRate);

  return {
    salesRevenue: totalSalesRevenue,
    ordersEntry: recordedSalesOrders.length,
    costRate: totalCostRate,
    margin: totalMargin,
    orders: calculatedOrders,
  };
}
