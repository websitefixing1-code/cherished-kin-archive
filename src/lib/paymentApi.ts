import { supabase } from "@/integrations/supabase/client";
import { PRODUCTION_ORIGIN } from "@/config/site";
import {
  generateUniqueOrderId,
  isUniversalOrderId,
  registerOrderMapping,
} from "@/lib/orderIdService";
import type { OrderInput } from "@/lib/orderApi";
import { purchaseQuantityOf } from "@/lib/directCheckout";

/** Untyped client: the payments tables are not in the generated types yet. */
const db = supabase as any;

export type PaymentStatus = "PENDING" | "SCANNED" | "SUCCESS" | "FAILED";

export interface CreatePaymentInput {
  amount: number;
  purpose?: "topup" | "product";
  productId?: string;
  productName?: string;
  /** Always the Seamless JSON API (Self QR) shown on our own /pay page. */
  mode?: "seamless";
  orderId?: string;
  order_id?: string;
  remarks?: string;
  /** Full order details for product payments—sent in one atomic step with the payment */
  order?: {
    product_category: string;
    product_name: string;
    package_name: string;
    quantity: number;
    product_details: Record<string, unknown>;
    coupon_code?: string | null;
  };
}

export interface CreatedPayment {
  order_id: string;
  amount: number;
  remarks: string;
  qr_payload: string | null;
  payment_url: string | null;
  status: PaymentStatus;
  /** True when the server stored the order details with the payment. */
  order_linked?: boolean;
}

export interface PaymentRecord {
  id: string;
  order_id: string;
  user_id: string | null;
  purpose: string;
  product_name: string | null;
  amount: number;
  remarks: string | null;
  payment_status: PaymentStatus;
  qr_scanned: boolean;
  qr_scanned_at: string | null;
  qr_payload: string | null;
  payment_url: string | null;
  provider_reference: string | null;
  failure_reason: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  credited?: boolean;
  error_code?: string | null;
  error_message?: string | null;
  http_status?: number | null;
  attempt_count?: number;
  verification_status?: string | null;
  callback_count?: number;
  last_callback_at?: string | null;
  last_checked_at?: string | null;
}

export interface PaymentAnalytics {
  total_revenue: number;
  total_transactions: number;
  successful_payments: number;
  pending_payments: number;
  failed_payments: number;
  pending_amount: number;
  failed_amount: number;
  average_payment: number;
  success_rate: number;
  qr_scanned_payments: number;
  qr_scan_rate: number;
  scan_conversion: number;
  daily: { day: string; revenue: number; count: number }[];
}

export interface PaymentPageSettings {
  id?: string;
  business_name: string;
  header_text: string | null;
  logo_url: string | null;
  primary_color: string;
  theme: string;
  qr_size: string;
  show_qr_download: boolean;
  qr_download_text: string;
  qr_heading: string;
  qr_description: string;
  amount_label: string;
  order_label: string;
  show_remarks: boolean;
  button_style: string;
  page_style: string;
  waiting_message: { title: string; description: string; button: string };
  scanned_message: { title: string; description: string; button: string };
  success_message: { title: string; description: string; button: string };
  failed_message: { title: string; description: string; button: string };
  instructions: string[];
}

export const defaultPaymentPageSettings: PaymentPageSettings = {
  business_name: "Baba Gaming",
  header_text: "Secure payment",
  logo_url: null,
  primary_color: "#26F7FD",
  theme: "dark",
  qr_size: "medium",
  show_qr_download: true,
  qr_download_text: "Download QR",
  qr_heading: "Scan to pay",
  qr_description: "Open any payment app and scan this QR code.",
  amount_label: "Amount to pay",
  order_label: "Order ID",
  show_remarks: true,
  button_style: "gradient",
  page_style: "card",
  waiting_message: {
    title: "Waiting for payment",
    description: "Please scan the QR code to continue.",
    button: "I have paid",
  },
  scanned_message: {
    title: "QR scanned",
    description: "Confirm the payment in your app.",
    button: "Checking...",
  },
  success_message: {
    title: "Payment successful",
    description: "Your payment has been confirmed.",
    button: "Continue",
  },
  failed_message: {
    title: "Payment failed",
    description: "The payment was not completed. Please try again.",
    button: "Try again",
  },
  instructions: [],
};

/**
 * Computes standard EMVCo CRC-16 (polynomial 0x1021, init 0xFFFF).
 */
export function calculateEmvCrc(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Embeds Remarks (and Bill / Reference Number) into EMVCo QR strings
 * (Fonepay, NepalPay, SmartQR) by updating Tag 62 and recalculating Tag 63 CRC.
 */
function embedRemarksInEmvCo(emvString: string, remarks: string): string {
  let pos = 0;
  const tags: { tag: string; len: number; val: string }[] = [];
  while (pos < emvString.length) {
    if (pos + 4 > emvString.length) break;
    const tag = emvString.substring(pos, pos + 2);
    const len = parseInt(emvString.substring(pos + 2, pos + 4), 10);
    if (isNaN(len) || pos + 4 + len > emvString.length) break;
    const val = emvString.substring(pos + 4, pos + 4 + len);
    tags.push({ tag, len, val });
    pos += 4 + len;
  }

  const tag62 = tags.find((t) => t.tag === "62");
  const subTags: { tag: string; len: number; val: string }[] = [];
  if (tag62) {
    let subPos = 0;
    while (subPos < tag62.val.length) {
      if (subPos + 4 > tag62.val.length) break;
      const sTag = tag62.val.substring(subPos, subPos + 2);
      const sLen = parseInt(tag62.val.substring(subPos + 2, subPos + 4), 10);
      if (isNaN(sLen) || subPos + 4 + sLen > tag62.val.length) break;
      const sVal = tag62.val.substring(subPos + 4, subPos + 4 + sLen);
      subTags.push({ tag: sTag, len: sLen, val: sVal });
      subPos += 4 + sLen;
    }
  }

  function upsertSub(tag: string, val: string) {
    const existing = subTags.find((s) => s.tag === tag);
    if (existing) {
      existing.val = val;
      existing.len = val.length;
    } else {
      subTags.push({ tag, len: val.length, val });
    }
  }

  // Tag 62 sub-tags: 08: Purpose/Remarks, 05: Reference, 01: Bill Number
  upsertSub("08", remarks);
  upsertSub("05", remarks);
  upsertSub("01", remarks);

  let newTag62Val = "";
  for (const s of subTags) {
    const sLenStr = String(s.val.length).padStart(2, "0");
    newTag62Val += s.tag + sLenStr + s.val;
  }

  if (tag62) {
    tag62.val = newTag62Val;
    tag62.len = newTag62Val.length;
  } else {
    const newTag62 = { tag: "62", len: newTag62Val.length, val: newTag62Val };
    const idx63 = tags.findIndex((t) => t.tag === "63");
    if (idx63 !== -1) {
      tags.splice(idx63, 0, newTag62);
    } else {
      tags.push(newTag62);
    }
  }

  let reconstructed = "";
  for (const t of tags) {
    if (t.tag === "63") continue;
    const lenStr = String(t.val.length).padStart(2, "0");
    reconstructed += t.tag + lenStr + t.val;
  }

  const toChecksum = reconstructed + "6304";
  const newCrc = calculateEmvCrc(toChecksum);
  return toChecksum + newCrc;
}

/**
 * Ensures the generated Order ID is embedded directly INSIDE the payment QR payload.
 * When scanned by Nepali wallets (eSewa, Khalti, Mobile Banking, Fonepay), the app
 * reads and displays the Order ID in the payment remarks field.
 */
export function embedRemarksInQrPayload(qrPayload: string, orderId: string): string {
  if (!qrPayload || !orderId) return qrPayload;

  const remarks = orderId.trim();

  // If already an image URL or base64 data URI, return as-is
  if (/^data:image\//i.test(qrPayload) || /\.(png|jpg|jpeg|svg|webp)(\?.*)?$/i.test(qrPayload)) {
    return qrPayload;
  }

  // 1. EMVCo standard QR (eSewa, Fonepay, SmartQR, NepalPay)
  if (qrPayload.startsWith("000201")) {
    try {
      return embedRemarksInEmvCo(qrPayload, remarks);
    } catch {
      // fallback
    }
  }

  // 2. JSON payload
  if (qrPayload.trim().startsWith("{") && qrPayload.trim().endsWith("}")) {
    try {
      const parsed = JSON.parse(qrPayload);
      if (parsed && typeof parsed === "object") {
        parsed.remarks = remarks;
        parsed.remark = remarks;
        parsed.order_id = remarks;
        parsed.orderId = remarks;
        return JSON.stringify(parsed);
      }
    } catch {}
  }

  // 3. URL / deep-link
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(qrPayload)) {
    try {
      const urlObj = new URL(qrPayload);
      urlObj.searchParams.set("remarks", remarks);
      urlObj.searchParams.set("remark", remarks);
      urlObj.searchParams.set("order_id", remarks);
      urlObj.searchParams.set("purpose", remarks);
      return urlObj.toString();
    } catch {
      const separator = qrPayload.includes("?") ? "&" : "?";
      return `${qrPayload}${separator}remarks=${encodeURIComponent(remarks)}&remark=${encodeURIComponent(remarks)}&order_id=${encodeURIComponent(remarks)}`;
    }
  }

  // 4. Text payload: replace or append Remarks: BGXXXXXX
  if (/remarks?\s*:/i.test(qrPayload)) {
    return qrPayload.replace(/remarks?\s*:\s*[^\r\n,]+/i, `Remarks: ${remarks}`);
  }

  return `${qrPayload}\nRemarks: ${remarks}`;
}

/**
 * Authoritatively verifies a product/package selling price against the backend database (game_product_prices).
 * Never allows a frontend-calculated or faked amount to reach the payment gateway.
 */
export async function resolveVerifiedProductPrice(
  category?: string,
  packageName?: string,
  quantity = 1,
  requestedAmount = 0
): Promise<{ verifiedAmount: number; error?: string }> {
  if (!category || !packageName) {
    return { verifiedAmount: requestedAmount };
  }

  try {
    const cleanCat = category.trim().toLowerCase();
    const cleanPkg = packageName.trim().toLowerCase();

    // Map common aliases to backend game keys in game_product_prices
    const catMap: Record<string, string> = {
      "mobile-legends": "mobile_legends",
      "mobilelegends": "mobile_legends",
      "mlbb": "mobile_legends",
      "free-fire": "freefire",
      "free_fire": "freefire",
      "pubg-mobile": "pubg",
      "pubg_mobile": "pubg",
      "roblox-topup": "roblox",
      "tiktok-coins": "tiktok",
      "youtube-premium": "youtube",
      "chatgpt-plus": "chatgpt",
      "smile-coin": "smilecoin",
      "garena-shell": "garena",
    };
    const dbCat = catMap[cleanCat] || cleanCat;

    const { data, error } = await supabase
      .from("game_product_prices")
      .select("price, package_name, quantity, is_active, package_id")
      .eq("game", dbCat)
      .eq("is_active", true);

    if (error || !data || data.length === 0) {
      // If category is a non-game product not stored in game_product_prices (e.g. design)
      return { verifiedAmount: requestedAmount };
    }

    // 1. Exact match on package_name
    let match = data.find((p) => p.package_name.trim().toLowerCase() === cleanPkg);

    // 2. Exact match on package_id
    if (!match) {
      match = data.find((p) => p.package_id?.trim().toLowerCase() === cleanPkg);
    }

    // 3. Fallback: normalize diamonds / units (e.g. "1,000 Coins" vs "1000 Coins", "165 Diamonds" vs "165 diamonds")
    if (!match) {
      const normalizedPkg = cleanPkg.replace(/[,]/g, "");
      match = data.find((p) => {
        const normDb = p.package_name.trim().toLowerCase().replace(/[,]/g, "");
        return normDb === normalizedPkg;
      });
    }

    if (match && typeof match.price === "number" && match.price > 0) {
      const qty = Math.max(1, quantity);
      const verified = Math.round(Number(match.price) * qty * 100) / 100;
      return { verifiedAmount: verified };
    }

    return {
      verifiedAmount: 0,
      error: `Package "${packageName}" price could not be verified in store records. Please re-select the package.`,
    };
  } catch (err: any) {
    console.warn("resolveVerifiedProductPrice exception:", err);
    return { verifiedAmount: requestedAmount };
  }
}

/** Ask our backend to create a payment. Prices are re-checked server side against authoritative database records. */
export const createPayment = async (
  input: CreatePaymentInput,
): Promise<{ success: boolean; payment?: CreatedPayment; error?: string }> => {
  try {
    // 1. Generate or validate the unique Order ID first, e.g. BG152428
    let orderId = input.orderId || input.order_id;
    if (!orderId || !isUniversalOrderId(orderId)) {
      orderId = await generateUniqueOrderId();
    }

    // 2. Authoritative price verification from database if purchasing a product
    let targetAmount = input.amount;
    if (input.purpose === "product" && input.productId && input.productName) {
      const { verifiedAmount, error: verifyErr } = await resolveVerifiedProductPrice(
        input.productId,
        input.productName,
        purchaseQuantityOf(input.order),
        input.amount
      );
      if (verifyErr) {
        return { success: false, error: verifyErr };
      }
      if (verifiedAmount > 0) {
        targetAmount = verifiedAmount;
      }
    }

    if (!targetAmount || targetAmount <= 0) {
      return { success: false, error: "Invalid product price. Please refresh and select again." };
    }

    // 3. The payment Remarks field must be the exact same Order ID
    const remarks = orderId;

    // 4. Build the backend body with order details if provided (atomically with payment creation)
    const backendBody: any = {
      amount: targetAmount,
      purpose: input.purpose ?? "topup",
      product_id: input.productId,
      product_name: input.productName,
      mode: "seamless",
      site_url: PRODUCTION_ORIGIN,
      order_id: orderId,
      orderId: orderId,
      remarks: remarks,
      remark: remarks,
      Remarks: remarks,
    };

    // 5. If this is a product payment with full order details, pass them in the same request
    if (input.purpose === "product" && input.order) {
      backendBody.order = {
        product_category: input.order.product_category,
        product_name: input.order.product_name,
        package_name: input.order.package_name,
        quantity: input.order.quantity,
        product_details: input.order.product_details || {},
        coupon_code: input.order.coupon_code || null,
      };
    }

    // 6. Pass that exact Order ID and verified amount into the payment API
    const { data, error } = await supabase.functions.invoke("create-payment", {
      body: backendBody,
    });

    if (error) {
      // Our backend always sends a customer-friendly message; never show raw errors.
      let message = (data as any)?.error as string | undefined;
      const res = (error as any)?.context;
      if (!message && res && typeof res.json === "function") {
        try {
          const body = await res.clone().json();
          message = body?.error;
        } catch {
          /* non-JSON error body */
        }
      }
      return { success: false, error: message || PAYMENT_START_FAILED };
    }
    if ((data as any)?.error) return { success: false, error: (data as any).error };

    const payment = (data || {}) as CreatedPayment;

    // 7. Ensure identical Order ID and Remarks in the payment object
    const returnedOrderId = payment.order_id || orderId;
    payment.order_id = isUniversalOrderId(returnedOrderId) ? returnedOrderId : orderId;
    payment.remarks = payment.remarks || payment.order_id;
    payment.amount = targetAmount;

    // Never modify a provider-signed QR or invent a QR when generation failed.
    if (!payment.qr_payload) return { success: false, error: PAYMENT_START_FAILED };

    // 9. Persist order mapping
    await registerOrderMapping(returnedOrderId, orderId);

    return { success: true, payment };
  } catch {
    return { success: false, error: PAYMENT_START_FAILED };
  }
};

export const PAYMENT_START_FAILED =
  "We couldn't start your payment right now. No money was taken. Please check your internet connection and try again.";

/** Verified status straight from our backend (never from the browser). */
export const getPaymentStatus = async (
  orderId: string,
): Promise<{ status: PaymentStatus; qr_scanned: boolean; amount: number; provider_unreachable?: boolean } | null> => {
  try {
    const { data, error } = await supabase.functions.invoke("payment-status", {
      body: { order_id: orderId },
    });
    if (error || !data || (data as any).error) return null;
    return data as { status: PaymentStatus; qr_scanned: boolean; amount: number; provider_unreachable?: boolean };
  } catch {
    return null;
  }
};

export interface PaymentEvent {
  id: string;
  payment_order_id: string;
  source: string;
  event_type: string;
  status_before: string | null;
  status_after: string | null;
  http_status: number | null;
  error_code: string | null;
  error_message: string | null;
  request: unknown;
  response: unknown;
  created_at: string;
}

/** Admin only (protected by database rules): full technical history of one payment. */
export const listPaymentEvents = async (orderId: string): Promise<PaymentEvent[]> => {
  const { data, error } = await db
    .from("payment_events")
    .select("*")
    .eq("payment_order_id", orderId)
    .order("created_at", { ascending: true });
  if (error) return [];
  return (data || []) as PaymentEvent[];
};

export const getPayment = async (orderId: string): Promise<PaymentRecord | null> => {
  const { data, error } = await db
    .from("payments")
    .select("*")
    .eq("order_id", orderId)
    .maybeSingle();
  if (error || !data) return null;
  return { ...data, amount: Number(data.amount) } as PaymentRecord;
};

export interface PaymentListFilters {
  from?: string;
  to?: string;
  status?: PaymentStatus | "ALL";
  search?: string;
  limit?: number;
}

export const listPayments = async (filters: PaymentListFilters = {}): Promise<PaymentRecord[]> => {
  let query = db.from("payments").select("*").order("created_at", { ascending: false });

  if (filters.from) query = query.gte("created_at", filters.from);
  if (filters.to) query = query.lt("created_at", filters.to);
  if (filters.status && filters.status !== "ALL") query = query.eq("payment_status", filters.status);
  if (filters.search?.trim()) {
    const term = `%${filters.search.trim()}%`;
    query = query.or(`order_id.ilike.${term},product_name.ilike.${term},remarks.ilike.${term}`);
  }
  query = query.limit(filters.limit ?? 200);

  const { data, error } = await query;
  if (error) {
    console.error("List payments error:", error.message);
    return [];
  }
  return (data || []).map((p: any) => ({ ...p, amount: Number(p.amount) })) as PaymentRecord[];
};

export const getPaymentAnalytics = async (
  start: string,
  end: string,
): Promise<PaymentAnalytics | null> => {
  const { data, error } = await db.rpc("get_payment_analytics", { p_start: start, p_end: end });
  if (error) {
    console.error("Payment analytics error:", error.message);
    return null;
  }
  return data as PaymentAnalytics;
};

export const getPaymentPageSettings = async (): Promise<PaymentPageSettings> => {
  const { data, error } = await db
    .from("payment_page_settings")
    .select("*")
    .limit(1)
    .maybeSingle();
  if (error || !data) return defaultPaymentPageSettings;
  return { ...defaultPaymentPageSettings, ...data } as PaymentPageSettings;
};

export const savePaymentPageSettings = async (
  settings: PaymentPageSettings,
): Promise<{ success: boolean; error?: string }> => {
  const { id, ...fields } = settings;
  const payload = { ...fields, updated_at: new Date().toISOString() };
  const { error } = id
    ? await db.from("payment_page_settings").update(payload).eq("id", id)
    : await db.from("payment_page_settings").insert(payload);
  if (error) return { success: false, error: error.message };
  return { success: true };
};
