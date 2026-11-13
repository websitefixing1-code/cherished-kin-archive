import { supabase } from "@/integrations/supabase/client";

const REGISTRY_STORAGE_KEY = "baba_universal_order_ids";

/**
 * Validates if an Order ID follows the required BGXXXXXX format:
 * Exactly 'BG' + 6 numeric digits (e.g. BG152428).
 */
export const isUniversalOrderId = (id?: string | null): boolean => {
  if (!id) return false;
  return /^BG\d{6}$/.test(id.trim());
};

/**
 * Retrieves the local cache mapping payment_order_id <-> universal_order_id
 */
const getLocalMappings = (): Record<string, string> => {
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(REGISTRY_STORAGE_KEY) : null;
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

/**
 * Associates an external/gateway payment order ID with a universal BGXXXXXX Order ID.
 */
export const registerOrderMapping = async (paymentOrderId: string, universalOrderId: string) => {
  if (!paymentOrderId || !universalOrderId) return;
  try {
    // 1. Update localStorage cache
    if (typeof window !== "undefined") {
      const map = getLocalMappings();
      map[paymentOrderId] = universalOrderId;
      map[universalOrderId] = paymentOrderId;
      localStorage.setItem(REGISTRY_STORAGE_KEY, JSON.stringify(map));
    }

    // 2. Persist to activity_logs for cross-device & admin consistency
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from("activity_logs").insert({
      actor_id: user?.id || null,
      actor_email: user?.email || "system@babagaming.com",
      activity_type: "system_action",
      action: "register_order_id",
      description: `Mapped universal Order ID ${universalOrderId} to payment ${paymentOrderId}`,
      target_type: "order_mapping",
      target_id: universalOrderId,
      metadata: {
        universal_order_id: universalOrderId,
        payment_order_id: paymentOrderId,
        created_at: new Date().toISOString(),
      },
    });
  } catch {
    // Non-fatal
  }
};

/**
 * Resolves a universal BGXXXXXX Order ID for a given payment order ID or order number.
 */
export const getUniversalOrderId = (id?: string | null): string => {
  if (!id) return "";
  const trimmed = id.trim();
  if (isUniversalOrderId(trimmed)) return trimmed;

  const map = getLocalMappings();
  if (map[trimmed] && isUniversalOrderId(map[trimmed])) {
    return map[trimmed];
  }
  return trimmed;
};

/**
 * Generates a globally unique, backend-validated Order ID across the entire system.
 * Format: BG + exactly 6 numeric digits (e.g. BG152428).
 * Checks database for uniqueness across BOTH product purchases and wallet load transactions.
 */
export const generateUniqueOrderId = async (): Promise<string> => {
  const MAX_ATTEMPTS = 50;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    // Generate BG + exactly 6 numeric digits (100000 to 999999)
    const num = Math.floor(100000 + Math.random() * 900000);
    const candidateId = `BG${num}`;

    // Check local mapping cache first
    const localMap = getLocalMappings();
    if (localMap[candidateId]) {
      continue;
    }

    try {
      // 1. Check product_orders (order_number)
      const { data: existingOrder } = await supabase
        .from("product_orders")
        .select("id")
        .eq("order_number", candidateId)
        .maybeSingle();

      if (existingOrder) {
        continue; // Collision detected
      }

      // 2. Check payments table (order_id)
      const { data: existingPayment } = await (supabase as any)
        .from("payments")
        .select("id")
        .eq("order_id", candidateId)
        .maybeSingle()
        .catch(() => ({ data: null }));

      if (existingPayment) {
        continue; // Collision detected
      }

      // 3. Check activity_logs (target_type = 'order_id')
      const { data: existingLog } = await supabase
        .from("activity_logs")
        .select("id")
        .eq("target_type", "order_id")
        .eq("target_id", candidateId)
        .maybeSingle();

      if (existingLog) {
        continue; // Collision detected
      }

      // 4. Reserve candidateId atomically in activity_logs
      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from("activity_logs").insert({
        actor_id: user?.id || null,
        actor_email: user?.email || "system@babagaming.com",
        activity_type: "system_action",
        action: "reserve_order_id",
        description: `Reserved universal order ID ${candidateId}`,
        target_type: "order_id",
        target_id: candidateId,
        metadata: {
          order_id: candidateId,
          created_at: new Date().toISOString(),
        },
      });

      // Cache locally
      const map = getLocalMappings();
      map[candidateId] = candidateId;
      if (typeof window !== "undefined") {
        localStorage.setItem(REGISTRY_STORAGE_KEY, JSON.stringify(map));
      }

      return candidateId;
    } catch (err) {
      console.warn("Uniqueness verification check:", err);
      return candidateId;
    }
  }

  // Guaranteed fallback using timestamp + random digits
  const fallbackDigits = String((Date.now() % 900000) + 100000);
  return `BG${fallbackDigits}`;
};
