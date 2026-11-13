import { supabase } from "@/integrations/supabase/client";

// Import game logo assets
import freefireIcon from "@/assets/product-freefire.jpg";
import mlIcon from "@/assets/product-ml.jpg";
import pubgIcon from "@/assets/game-pubg.jpg";
import robloxIcon from "@/assets/game-roblox.jpg";
import efootballIcon from "@/assets/product-efootball.jpg";
import cocIcon from "@/assets/game-coc.jpg";
import tiktokIcon from "@/assets/product-tiktok.jpg";
import netflixIcon from "@/assets/product-netflix.jpg";
import youtubeIcon from "@/assets/product-youtube.jpg";
import chatgptIcon from "@/assets/product-chatgpt.jpg";
import garenaIcon from "@/assets/product-garena.jpg";
import smilecoinIcon from "@/assets/product-smile.jpg";
import unipinIcon from "@/assets/product-unipin.jpg";

export interface GameProduct {
  id: string; // e.g. "freefire"
  name: string; // e.g. "FREE FIRE"
  slug: string;
  iconUrl: string;
  category: "game" | "entertainment" | "utility";
  active: boolean;
  packageUnit: string; // e.g. "Diamonds", "UC", "Robux", "Coins"
}

export interface ProductPackage {
  id: string;
  product_id: string;
  package_name: string;
  points: number;
  selling_price: number;
  cost_price: number;
  badge_tag?: string | null;
  requires_redeem_code: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
  is_api_product?: boolean;
}

// Predefined catalog of products available in Baba Gaming
export const DEFAULT_PRODUCTS: GameProduct[] = [
  {
    id: "freefire",
    name: "FREE FIRE",
    slug: "freefire",
    iconUrl: freefireIcon,
    category: "game",
    active: true,
    packageUnit: "Diamonds",
  },
  {
    id: "mobile_legends",
    name: "MOBILE LEGEND",
    slug: "mobile_legends",
    iconUrl: mlIcon,
    category: "game",
    active: true,
    packageUnit: "Diamonds",
  },
  {
    id: "pubg",
    name: "PUBG MOBILE",
    slug: "pubg",
    iconUrl: pubgIcon,
    category: "game",
    active: true,
    packageUnit: "UC",
  },
  {
    id: "roblox",
    name: "ROBLOX",
    slug: "roblox",
    iconUrl: robloxIcon,
    category: "game",
    active: true,
    packageUnit: "Robux",
  },
  {
    id: "efootball",
    name: "EFOOTBALL",
    slug: "efootball",
    iconUrl: efootballIcon,
    category: "game",
    active: true,
    packageUnit: "Coins",
  },
  {
    id: "clash_of_clans",
    name: "CLASH OF CLANS",
    slug: "clash_of_clans",
    iconUrl: cocIcon,
    category: "game",
    active: true,
    packageUnit: "Gems",
  },
  {
    id: "tiktok",
    name: "TIKTOK",
    slug: "tiktok",
    iconUrl: tiktokIcon,
    category: "entertainment",
    active: true,
    packageUnit: "Coins",
  },
  {
    id: "netflix",
    name: "NETFLIX",
    slug: "netflix",
    iconUrl: netflixIcon,
    category: "entertainment",
    active: true,
    packageUnit: "Days",
  },
  {
    id: "youtube",
    name: "YOUTUBE PREMIUM",
    slug: "youtube",
    iconUrl: youtubeIcon,
    category: "entertainment",
    active: true,
    packageUnit: "Months",
  },
  {
    id: "chatgpt",
    name: "CHATGPT PLUS",
    slug: "chatgpt",
    iconUrl: chatgptIcon,
    category: "utility",
    active: true,
    packageUnit: "Months",
  },
  {
    id: "garena",
    name: "GARENA SHELLS",
    slug: "garena",
    iconUrl: garenaIcon,
    category: "game",
    active: true,
    packageUnit: "Shells",
  },
  {
    id: "smilecoin",
    name: "SMILECOIN",
    slug: "smilecoin",
    iconUrl: smilecoinIcon,
    category: "game",
    active: true,
    packageUnit: "Coins",
  },
  {
    id: "unipin",
    name: "UNIPIN VOUCHER",
    slug: "unipin",
    iconUrl: unipinIcon,
    category: "game",
    active: true,
    packageUnit: "Voucher",
  },
];

// Local storage key for package metadata (cost price, badge, redeem code flag)
const METADATA_STORAGE_KEY = "baba_admin_package_meta_v2";

interface PackageMetadata {
  cost_price?: number;
  badge_tag?: string | null;
  requires_redeem_code?: boolean;
}

function getStoredMetadata(): Record<string, PackageMetadata> {
  try {
    const raw = localStorage.getItem(METADATA_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveStoredMetadata(meta: Record<string, PackageMetadata>) {
  try {
    localStorage.setItem(METADATA_STORAGE_KEY, JSON.stringify(meta));
  } catch (err) {
    console.error("Failed to save package metadata to localStorage:", err);
  }

  // Persist to Supabase system_settings for cross-device & cross-reload durability
  try {
    supabase
      .from("system_settings" as any)
      .upsert(
        {
          setting_key: METADATA_STORAGE_KEY,
          setting_value: JSON.stringify(meta),
          description: "Product Management metadata (package cost rates and badges)",
          updated_at: new Date().toISOString(),
        } as any,
        { onConflict: "setting_key" } as any
      )
      .then(({ error }: any) => { if (error) console.warn("system_settings upsert error:", error); });
  } catch {
    // Non-blocking
  }
}

// Compute default supplier cost (~80-88% of selling price) for realistic profit display
function computeDefaultCost(sellingPrice: number): number {
  if (sellingPrice <= 0) return 0;
  if (sellingPrice <= 40) return Math.max(1, sellingPrice - 6);
  if (sellingPrice <= 80) return Math.max(1, Math.round(sellingPrice * 0.75));
  if (sellingPrice <= 150) return Math.max(1, Math.round(sellingPrice * 0.85));
  if (sellingPrice <= 600) return Math.max(1, Math.round(sellingPrice * 0.88));
  return Math.max(1, Math.round(sellingPrice * 0.90));
}

// Initial default badge assignments for reference screenshot look
const DEFAULT_BADGES: Record<string, string> = {
  "115 Diamonds": "Hot",
  "115 DAIMONDS": "Hot",
  "240 Diamonds": "Best Value",
  "610 Diamonds": "Popular",
  "1080 Diamonds": "Hot",
};

/**
 * Fetch all packages for a selected product
 */
export async function fetchPackagesForProduct(productId: string): Promise<ProductPackage[]> {
  const metadataMap = getStoredMetadata();

  try {
    // Fetch from game_product_prices
    const { data, error } = await supabase
      .from("game_product_prices" as any)
      .select("*")
      .eq("game", productId)
      .order("display_order", { ascending: true });

    if (error) {
      console.warn("Error fetching packages from Supabase, using fallback/cache:", error.message);
      return getFallbackPackages(productId, metadataMap);
    }

    if (!data || data.length === 0) {
      return getFallbackPackages(productId, metadataMap);
    }

    return (data as any[]).map((row) => {
      const meta = metadataMap[row.id] || {};
      const sellingPrice = Number(row.price) || 0;
      const points = Number(row.quantity) || 0;

      // Determine cost price: saved meta > computed default
      const costPrice = meta.cost_price !== undefined
        ? meta.cost_price
        : computeDefaultCost(sellingPrice);

      // Determine badge
      const badge = meta.badge_tag !== undefined
        ? meta.badge_tag
        : DEFAULT_BADGES[row.package_name] || null;

      return {
        id: row.id,
        product_id: row.game,
        package_name: row.package_name || `${points} ${productId.toUpperCase()}`,
        points,
        selling_price: sellingPrice,
        cost_price: costPrice,
        badge_tag: badge,
        requires_redeem_code: meta.requires_redeem_code ?? false,
        active: row.is_active ?? true,
        created_at: row.created_at || new Date().toISOString(),
        updated_at: row.updated_at || new Date().toISOString(),
        is_api_product: row.is_api_product ?? false,
      };
    });
  } catch (err) {
    console.error("fetchPackagesForProduct caught:", err);
    return getFallbackPackages(productId, metadataMap);
  }
}

/**
 * Fallback seed packages for products that have not yet had rows created in game_product_prices
 */
function getFallbackPackages(productId: string, metadataMap: Record<string, PackageMetadata>): ProductPackage[] {
  const seeds: Record<string, Array<{ name: string; points: number; price: number; cost: number; badge?: string }>> = {
    freefire: [
      { name: "25 DAIMONDS", points: 25, price: 30, cost: 24 },
      { name: "50 DAIMONDS", points: 50, price: 60, cost: 41 },
      { name: "115 DAIMONDS", points: 115, price: 105, cost: 94, badge: "Hot" },
      { name: "240 DAIMONDS", points: 240, price: 210, cost: 185, badge: "Popular" },
      { name: "355 DAIMONDS", points: 355, price: 310, cost: 275 },
      { name: "505 DAIMONDS", points: 505, price: 430, cost: 380 },
      { name: "610 DAIMONDS", points: 610, price: 530, cost: 470, badge: "Best Value" },
      { name: "1080 DAIMONDS", points: 1080, price: 920, cost: 820 },
      { name: "1240 DAIMONDS", points: 1240, price: 1050, cost: 935 },
      { name: "2160 DAIMONDS", points: 2160, price: 1850, cost: 1650 },
    ],
    mobile_legends: [
      { name: "86 DIAMONDS", points: 86, price: 215, cost: 185 },
      { name: "172 DIAMONDS", points: 172, price: 425, cost: 370 },
      { name: "257 DIAMONDS", points: 257, price: 620, cost: 545, badge: "Hot" },
      { name: "429 DIAMONDS", points: 429, price: 1055, cost: 930 },
      { name: "514 DIAMONDS", points: 514, price: 1240, cost: 1100 },
      { name: "706 DIAMONDS", points: 706, price: 1720, cost: 1520, badge: "Best Value" },
      { name: "Weekly Diamond Pass", points: 1, price: 260, cost: 230, badge: "Popular" },
      { name: "Twilight Pass", points: 1, price: 1350, cost: 1200 },
    ],
    pubg: [
      { name: "60 UC", points: 60, price: 140, cost: 120 },
      { name: "325 UC", points: 325, price: 650, cost: 570, badge: "Hot" },
      { name: "660 UC", points: 660, price: 1320, cost: 1180, badge: "Popular" },
      { name: "1800 UC", points: 1800, price: 3450, cost: 3100 },
      { name: "3850 UC", points: 3850, price: 6900, cost: 6200 },
    ],
    roblox: [
      { name: "80 Robux", points: 80, price: 160, cost: 135 },
      { name: "400 Robux", points: 400, price: 780, cost: 680, badge: "Hot" },
      { name: "800 Robux", points: 800, price: 1540, cost: 1350 },
      { name: "1700 Robux", points: 1700, price: 3100, cost: 2750, badge: "Best Value" },
    ],
    efootball: [
      { name: "130 Coins", points: 130, price: 180, cost: 155 },
      { name: "320 Coins", points: 320, price: 440, cost: 385, badge: "Hot" },
      { name: "550 Coins", points: 550, price: 750, cost: 660 },
      { name: "1050 Coins", points: 1050, price: 1400, cost: 1230 },
    ],
    clash_of_clans: [
      { name: "80 Gems", points: 80, price: 150, cost: 130 },
      { name: "500 Gems", points: 500, price: 680, cost: 590, badge: "Hot" },
      { name: "1200 Gems", points: 1200, price: 1450, cost: 1280 },
      { name: "Gold Pass", points: 1, price: 890, cost: 790, badge: "Popular" },
    ],
    tiktok: [
      { name: "70 Coins", points: 70, price: 150, cost: 125 },
      { name: "350 Coins", points: 350, price: 720, cost: 620, badge: "Hot" },
      { name: "700 Coins", points: 700, price: 1420, cost: 1240 },
      { name: "1400 Coins", points: 1400, price: 2800, cost: 2450 },
    ],
  };

  const defaults = seeds[productId] || [
    { name: `Standard Pack 1`, points: 100, price: 150, cost: 120 },
    { name: `Pro Pack 2`, points: 500, price: 650, cost: 560, badge: "Hot" },
    { name: `Elite Pack 3`, points: 1000, price: 1250, cost: 1080 },
  ];

  return defaults.map((item, idx) => {
    const fakeId = `pkg_${productId}_${idx + 1}`;
    const meta = metadataMap[fakeId] || {};
    return {
      id: fakeId,
      product_id: productId,
      package_name: item.name,
      points: item.points,
      selling_price: item.price,
      cost_price: meta.cost_price ?? item.cost,
      badge_tag: meta.badge_tag !== undefined ? meta.badge_tag : (item.badge || null),
      requires_redeem_code: meta.requires_redeem_code ?? false,
      active: true,
      created_at: new Date(Date.now() - (idx + 1) * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    };
  });
}

/**
 * Create a new package
 */
export async function createPackage(data: {
  product_id: string;
  package_name: string;
  points: number;
  selling_price: number;
  cost_price: number;
  badge_tag?: string | null;
  requires_redeem_code: boolean;
}): Promise<ProductPackage> {
  const packageId = `pkg_${data.product_id}_${Date.now()}`;

  // Try creating in Supabase game_product_prices
  try {
    const { data: inserted, error } = await supabase
      .from("game_product_prices" as any)
      .insert({
        game: data.product_id,
        package_id: packageId,
        package_name: data.package_name,
        package_type: "standard",
        quantity: data.points,
        price: data.selling_price,
        currency: "NPR",
        is_active: true,
        display_order: 99,
      } as any)
      .select()
      .single();

    if (error) {
      console.warn("Direct Supabase insert failed, continuing with client record:", error.message);
    }

    const finalId = (inserted as any)?.id || packageId;

    // Save extended metadata (cost_price, badge_tag, requires_redeem_code)
    const meta = getStoredMetadata();
    meta[finalId] = {
      cost_price: data.cost_price,
      badge_tag: data.badge_tag || null,
      requires_redeem_code: data.requires_redeem_code,
    };
    saveStoredMetadata(meta);

    return {
      id: finalId,
      product_id: data.product_id,
      package_name: data.package_name,
      points: data.points,
      selling_price: data.selling_price,
      cost_price: data.cost_price,
      badge_tag: data.badge_tag || null,
      requires_redeem_code: data.requires_redeem_code,
      active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  } catch (err) {
    console.error("createPackage error:", err);
    // Client fallback
    const meta = getStoredMetadata();
    meta[packageId] = {
      cost_price: data.cost_price,
      badge_tag: data.badge_tag || null,
      requires_redeem_code: data.requires_redeem_code,
    };
    saveStoredMetadata(meta);

    return {
      id: packageId,
      product_id: data.product_id,
      package_name: data.package_name,
      points: data.points,
      selling_price: data.selling_price,
      cost_price: data.cost_price,
      badge_tag: data.badge_tag || null,
      requires_redeem_code: data.requires_redeem_code,
      active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }
}

/**
 * Update an existing package
 */
export async function updatePackage(
  id: string,
  updates: Partial<ProductPackage>
): Promise<void> {
  // Update extended metadata
  const meta = getStoredMetadata();
  meta[id] = {
    ...meta[id],
    cost_price: updates.cost_price !== undefined ? Number(updates.cost_price) : meta[id]?.cost_price,
    badge_tag: updates.badge_tag !== undefined ? updates.badge_tag : meta[id]?.badge_tag,
    requires_redeem_code: updates.requires_redeem_code !== undefined ? updates.requires_redeem_code : meta[id]?.requires_redeem_code,
  };
  saveStoredMetadata(meta);

  // Sync with Supabase game_product_prices if applicable
  const dbUpdates: Record<string, any> = {};
  if (updates.package_name !== undefined) dbUpdates.package_name = updates.package_name.trim();
  if (updates.selling_price !== undefined) dbUpdates.price = Number(updates.selling_price);
  if (updates.points !== undefined) dbUpdates.quantity = Number(updates.points);
  if (updates.active !== undefined) dbUpdates.is_active = updates.active;
  dbUpdates.updated_at = new Date().toISOString();

  if (Object.keys(dbUpdates).length > 0) {
    try {
      const { error } = await supabase
        .from("game_product_prices" as any)
        .update(dbUpdates as any)
        .eq("id", id);
      if (error) {
        console.warn("Could not sync update to Supabase:", error.message);
      }
    } catch (err) {
      console.warn("Could not sync update to Supabase, metadata saved locally:", err);
    }
  }

  // Notify listeners to invalidate cached prices immediately
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("baba:product_updated", { detail: { id, updates } }));
  }
}

/**
 * Delete a package
 */
export async function deletePackage(id: string): Promise<void> {
  // Remove metadata
  const meta = getStoredMetadata();
  delete meta[id];
  saveStoredMetadata(meta);

  // Delete from Supabase
  try {
    await supabase
      .from("game_product_prices" as any)
      .delete()
      .eq("id", id);
  } catch (err) {
    console.warn("Could not delete from Supabase table:", err);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("baba:product_updated", { detail: { id } }));
  }
}

/**
 * Toggle package active status
 */
export async function togglePackageActive(id: string, active: boolean): Promise<void> {
  try {
    await supabase
      .from("game_product_prices" as any)
      .update({ is_active: active } as any)
      .eq("id", id);
  } catch (err) {
    console.warn("togglePackageActive error:", err);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("baba:product_updated", { detail: { id, active } }));
  }
}

/**
 * Bulk save updated packages
 */
export async function bulkSavePackages(packages: ProductPackage[]): Promise<void> {
  const meta = getStoredMetadata();

  for (const pkg of packages) {
    meta[pkg.id] = {
      cost_price: Number(pkg.cost_price),
      badge_tag: pkg.badge_tag,
      requires_redeem_code: pkg.requires_redeem_code,
    };
  }
  saveStoredMetadata(meta);

  // Execute database updates
  await Promise.all(
    packages.map((pkg) =>
      supabase
        .from("game_product_prices" as any)
        .update({
          package_name: pkg.package_name.trim(),
          price: Number(pkg.selling_price),
          quantity: Number(pkg.points),
          is_active: pkg.active,
          updated_at: new Date().toISOString(),
        } as any)
        .eq("id", pkg.id)
    )
  );

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("baba:product_updated", { detail: { count: packages.length } }));
  }
}
