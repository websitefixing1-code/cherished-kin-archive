import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface CustomerField {
  key: string;
  label: string;
  value: string;
}

export type ProductGroupType = "mobile_legends" | "other" | "default";

const SYSTEM_KEYS = new Set([
  "purchase_quantity",
  "purchasequantity",
  "unit_price",
  "unitprice",
  "unit_quantity",
  "unitquantity",
  "cost_price",
  "costprice",
  "cost_rate",
  "costrate",
  "provider_product_id",
  "providerproductid",
  "provider_order_id",
  "providerorderid",
  "provider_id",
  "providerid",
  "provider_status",
  "providerstatus",
  "payment_method",
  "paymentmethod",
  "coupon_code",
  "couponcode",
  "coupon_discount",
  "coupondiscount",
  "total_price",
  "totalprice",
  "package_id",
  "packageid",
  "product_id",
  "productid",
  "order_id",
  "orderid",
  "order_number",
  "ordernumber",
  "is_custom",
  "iscustom",
  "currency",
  "timestamp",
  "created_at",
  "updated_at",
  "id",
  "status",
  "api_response",
  "api_request",
  "error",
  "error_message",
  "hash",
  "signature",
  "ug_status",
  "provider",
  "custom_fields",
  "user_inputs",
  "fields",
]);

const isEmpty = (val: any): boolean => {
  if (val === null || val === undefined) return true;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return true;
    const lower = trimmed.toLowerCase();
    if (lower === "n/a" || lower === "null" || lower === "undefined" || lower === "none") return true;
    return false;
  }
  if (Array.isArray(val)) {
    return val.length === 0;
  }
  if (typeof val === "object") {
    return Object.keys(val).length === 0;
  }
  return false;
};

const stringifyValue = (val: any): string => {
  if (Array.isArray(val)) {
    return val.map((v) => String(v)).join(", ");
  }
  if (typeof val === "object" && val !== null) {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
};

const formatLabel = (raw: string): string => {
  if (/^[A-Z][a-zA-Z0-9\s]*$/.test(raw) && raw.includes(" ")) {
    return raw;
  }
  return raw
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
};

export function getProductGroupType(order: any): ProductGroupType {
  const cat = (order?.product_category || "").toLowerCase().trim().replace(/[-_]/g, "");
  const name = (order?.product_name || "").toLowerCase().trim();

  // 1. Mobile Legends
  if (
    cat === "mobilelegends" ||
    cat === "mlbb" ||
    cat === "ml" ||
    name.includes("mobile legends") ||
    name.includes("mlbb")
  ) {
    return "mobile_legends";
  }

  // 2. Other products: Subscriptions, streaming, accounts, credentials, design, dynamic products
  const otherCategories = new Set([
    "netflix",
    "chatgpt",
    "youtube",
    "spotify",
    "prime",
    "primevideo",
    "capcut",
    "roblox",
    "tiktok",
    "design",
    "graphicdesign",
    "postdesign",
    "bannerdesign",
    "logodesign",
    "thumbnaildesign",
    "dynamic",
    "custom",
  ]);

  if (otherCategories.has(cat)) {
    return "other";
  }

  const otherKeywords = [
    "netflix",
    "chatgpt",
    "chat gpt",
    "youtube",
    "spotify",
    "prime video",
    "capcut",
    "roblox",
    "tiktok",
    "post design",
    "banner design",
    "logo design",
    "thumbnail design",
  ];
  if (otherKeywords.some((kw) => name.includes(kw))) {
    return "other";
  }

  // Check if product_details explicitly holds other account/custom fields
  let details: any = order?.product_details;
  if (typeof details === "string") {
    try {
      details = JSON.parse(details);
    } catch {
      details = {};
    }
  }
  if (details && typeof details === "object") {
    if (
      details.custom_fields ||
      details.user_inputs ||
      details.fields ||
      details.password ||
      details.backupCodes ||
      details.designType ||
      details.profileName
    ) {
      return "other";
    }
  }

  // 3. Default: Standard game topups (Free Fire, PUBG, Clash of Clans, eFootball, UniPin, Smile Coin, Garena, etc.)
  return "default";
}

export function extractCustomerOrderFields(order: any): CustomerField[] {
  if (!order) return [];

  const groupType = getProductGroupType(order);

  let details: Record<string, any> = {};
  if (order.product_details) {
    if (typeof order.product_details === "string") {
      try {
        details = JSON.parse(order.product_details);
      } catch {
        details = {};
      }
    } else if (typeof order.product_details === "object" && order.product_details !== null) {
      details = { ...order.product_details };
    }
  }

  let metadata: Record<string, any> = {};
  if (order.metadata) {
    if (typeof order.metadata === "string") {
      try {
        metadata = JSON.parse(order.metadata);
      } catch {
        metadata = {};
      }
    } else if (typeof order.metadata === "object" && order.metadata !== null) {
      metadata = { ...order.metadata };
    }
  }

  const combined: Record<string, any> = { ...metadata, ...details };

  const getFirstNonEmpty = (keys: string[]): string | null => {
    for (const k of keys) {
      if (!isEmpty(combined[k])) {
        return stringifyValue(combined[k]);
      }
    }
    return null;
  };

  // ==========================================
  // 1. MOBILE LEGENDS: Show Player User ID, Zone ID, and Player Name
  // ==========================================
  if (groupType === "mobile_legends") {
    const fields: CustomerField[] = [];

    const userId = getFirstNonEmpty(["uid", "userId", "user_id", "playerId", "player_id"]);
    if (userId) {
      fields.push({ key: "user_id", label: "Player User ID", value: userId });
    }

    const zoneId = getFirstNonEmpty(["zone_id", "zoneId"]);
    if (zoneId) {
      fields.push({ key: "zone_id", label: "Zone ID", value: zoneId });
    }

    const playerName = getFirstNonEmpty(["player_name", "playerName", "verified_ign", "ign", "username"]);
    if (playerName && playerName !== userId) {
      fields.push({ key: "player_name", label: "Player Name", value: playerName });
    }

    return fields;
  }

  // ==========================================
  // 2. DEFAULT (Free Fire, PUBG Mobile, Clash of Clans, eFootball, etc.):
  //    Show ONLY Player UID and Player Name
  // ==========================================
  if (groupType === "default") {
    const fields: CustomerField[] = [];

    const playerUid = getFirstNonEmpty([
      "uid",
      "userId",
      "user_id",
      "playerId",
      "player_id",
      "pubgId",
      "pubg_id",
      "player_uid",
      "playerUid",
      "account_id",
      "accountId",
    ]);
    if (playerUid) {
      fields.push({ key: "player_uid", label: "Player UID", value: playerUid });
    }

    const playerName = getFirstNonEmpty([
      "player_name",
      "playerName",
      "verified_ign",
      "ign",
      "username",
    ]);
    if (playerName && playerName !== playerUid) {
      fields.push({ key: "player_name", label: "Player Name", value: playerName });
    }

    return fields;
  }

  // ==========================================
  // 3. OTHER PRODUCTS (Netflix, ChatGPT, YouTube, Spotify, Roblox, TikTok, Design, Dynamic, etc.):
  //    Dynamically show the customer fields configured for that product and display exactly what the customer submitted
  // ==========================================
  const fields: CustomerField[] = [];

  // Expand any nested custom fields
  if (combined.custom_fields && typeof combined.custom_fields === "object") {
    if (Array.isArray(combined.custom_fields)) {
      for (const item of combined.custom_fields) {
        if (item && typeof item === "object") {
          const l = item.label || item.name || item.key;
          const v = item.value ?? item.val;
          if (l && v !== undefined) {
            combined[String(l)] = v;
          }
        }
      }
    } else {
      Object.assign(combined, combined.custom_fields);
    }
  }

  const handled = new Set<string>();

  const addIfPresent = (keys: string[], label: string, keyId: string) => {
    for (const k of keys) {
      if (!isEmpty(combined[k])) {
        const val = stringifyValue(combined[k]);
        fields.push({ key: keyId, label, value: val });
        keys.forEach((x) => handled.add(x));
        return;
      }
    }
  };

  addIfPresent(["username", "tiktok_username", "account_username"], "Username", "username");
  addIfPresent(["email", "account_email"], "Email", "email");
  addIfPresent(["password", "account_password"], "Password", "password");
  addIfPresent(["backupCodes", "backup_codes"], "Backup Codes", "backup_codes");
  addIfPresent(["profileName", "profile_name"], "Profile Name", "profile_name");
  addIfPresent(["designType", "design_type"], "Design Type", "design_type");
  addIfPresent(["whatsapp", "whatsapp_number", "phone", "mobile", "contact"], "WhatsApp", "whatsapp");
  addIfPresent(["facebook_name", "facebookName", "fb_name", "facebook"], "Facebook Name", "facebook_name");

  // Dynamic/custom product fields
  for (const [k, v] of Object.entries(combined)) {
    const normKey = k.toLowerCase().replace(/[-_]/g, "");
    if (SYSTEM_KEYS.has(normKey) || SYSTEM_KEYS.has(k) || handled.has(k)) {
      continue;
    }
    if (isEmpty(v)) continue;

    const label = formatLabel(k);
    const value = stringifyValue(v);

    if (!fields.some((f) => f.label.toLowerCase() === label.toLowerCase())) {
      fields.push({
        key: k,
        label,
        value,
      });
    }
  }

  return fields;
}

interface OrderProductDetailsProps {
  order: any;
  theme?: "light" | "dark" | "auto";
  className?: string;
}

export const OrderProductDetails: React.FC<OrderProductDetailsProps> = ({
  order,
  theme = "auto",
  className,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const fields = extractCustomerOrderFields(order);
  const isDark = theme === "dark";

  const handleCopy = async (value: string, key: string, label: string) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = value;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopiedKey(key);
      toast.success(`Copied ${label}`);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
      toast.error("Failed to copy to clipboard");
    }
  };

  if (!fields.length) {
    return (
      <div
        className={cn(
          "rounded-lg border p-3.5 text-xs text-muted-foreground",
          isDark
            ? "bg-[#141926] border-slate-800 text-slate-400"
            : "bg-muted/40 border-border/50 text-muted-foreground",
          className
        )}
      >
        No customer-entered details for this order.
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      {fields.map((field) => {
        const isCopied = copiedKey === field.key;
        return (
          <div
            key={field.key}
            className={cn(
              "flex items-center justify-between gap-3 p-2.5 rounded-lg border transition-colors",
              isDark
                ? "bg-[#141926] border-slate-800/90 hover:border-slate-700"
                : "bg-card border-border/60 hover:bg-muted/30 shadow-2xs"
            )}
          >
            <div className="min-w-0 flex-1">
              <span
                className={cn(
                  "text-[11px] font-semibold uppercase tracking-wider block",
                  isDark ? "text-slate-400" : "text-muted-foreground"
                )}
              >
                {field.label}
              </span>
              <span
                className={cn(
                  "text-sm font-semibold break-all select-all font-mono mt-0.5 block",
                  isDark ? "text-white" : "text-foreground"
                )}
              >
                {field.value}
              </span>
            </div>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleCopy(field.value, field.key, field.label)}
              className={cn(
                "h-7 px-2.5 rounded-[9px] text-xs font-semibold shrink-0 gap-1.5 transition-all shadow-2xs",
                isDark
                  ? "bg-[#1e2538] border-slate-700 text-slate-200 hover:bg-slate-700 hover:text-white"
                  : "bg-background border-border/80 text-foreground hover:bg-muted"
              )}
              title={`Copy ${field.label}`}
              aria-label={`Copy ${field.label}`}
            >
              {isCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-500 font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>
        );
      })}
    </div>
  );
};
