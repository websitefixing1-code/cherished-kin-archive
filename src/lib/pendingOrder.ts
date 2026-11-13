import type { OrderInput } from "@/lib/orderApi";
import { supabase } from "@/integrations/supabase/client";

/**
 * A product order that is waiting for a direct (hosted) payment to finish.
 * Persisted in the backend database (activity_logs) and backed by local cache
 * so orders can be placed reliably across sessions, devices, and reloads.
 */
export interface PendingDirectOrder {
  orderId: string;
  order: OrderInput;
  productLabel: string;
  savedAt: number;
}

const KEY = "ug_pending_direct_order";
const PLACED_KEY = "ug_placed_direct_orders";

export const savePendingOrder = async (orderId: string, order: OrderInput, productLabel: string) => {
  const payload: PendingDirectOrder = { orderId, order, productLabel, savedAt: Date.now() };

  // 1. Local cache for instant retrieval
  try {
    localStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    /* storage unavailable */
  }

  // 2. Authoritative backend database persistence
  try {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from("activity_logs").insert({
      actor_id: user?.id || null,
      actor_email: user?.email || "system@babagamingstore.com",
      activity_type: "system_action",
      action: "save_pending_order",
      description: `Saved pending order ${orderId} for ${productLabel}`,
      target_type: "pending_order",
      target_id: orderId,
      metadata: {
        orderId,
        order: JSON.parse(JSON.stringify(order)),
        productLabel,
        created_at: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.warn("Could not persist pending order to database activity_logs:", err);
  }
};

export const getPendingOrder = (orderId: string): PendingDirectOrder | null => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingDirectOrder;
    return parsed?.orderId === orderId ? parsed : null;
  } catch {
    return null;
  }
};

export const getPendingOrderAsync = async (orderId: string): Promise<PendingDirectOrder | null> => {
  // Check local first
  const local = getPendingOrder(orderId);
  if (local) return local;

  // Fallback to authoritative database record
  try {
    const { data, error } = await supabase
      .from("activity_logs")
      .select("metadata")
      .eq("target_type", "pending_order")
      .eq("target_id", orderId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data?.metadata) {
      const meta = data.metadata as any;
      if (meta?.order) {
        return {
          orderId,
          order: meta.order,
          productLabel: meta.productLabel || meta.order.product_name || "Game Product",
          savedAt: new Date(meta.created_at || Date.now()).getTime(),
        };
      }
    }
  } catch (err) {
    console.warn("getPendingOrderAsync database query error:", err);
  }
  return null;
};

export const clearPendingOrder = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};

/** Guard so a refresh of the confirmation page never places the same order twice. */
export const wasOrderPlaced = (orderId: string): boolean => {
  try {
    const list = JSON.parse(localStorage.getItem(PLACED_KEY) || "[]") as string[];
    return list.includes(orderId);
  } catch {
    return false;
  }
};

export const checkOrderPlacedInDb = async (orderId: string): Promise<boolean> => {
  try {
    const { data } = await supabase
      .from("product_orders")
      .select("id")
      .eq("order_number", orderId)
      .maybeSingle();
    return Boolean(data?.id);
  } catch {
    return false;
  }
};

export const markOrderPlaced = (orderId: string) => {
  try {
    const list = JSON.parse(localStorage.getItem(PLACED_KEY) || "[]") as string[];
    localStorage.setItem(PLACED_KEY, JSON.stringify([...list.slice(-30), orderId]));
  } catch {
    /* ignore */
  }
};
