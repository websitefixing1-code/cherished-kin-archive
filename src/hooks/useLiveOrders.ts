import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface LiveOrderItem {
  id: string;
  maskedName: string;
  packageName: string;
  amount: number;
  currency: string;
  timestamp: string;
}

// Clean and format exact product and package name for the live ticker
export function formatProductPackage(productName: string, packageName?: string): string {
  const prod = (productName || "").trim();
  const pkg = (packageName || "").trim();
  if (!pkg) return prod || "Game Package";
  if (!prod) return pkg;
  if (pkg.toLowerCase().includes(prod.toLowerCase())) return pkg;
  return `${prod} - ${pkg}`;
}

// Strictly mask real customer info hiding name with **** (e.g. "Rohan" -> "Ro****n", "Alex" -> "Al****", "user@..." -> "us****")
export function maskCustomerName(rawName?: string | null, rawEmail?: string | null): string {
  let name = (rawName || "").trim();
  if (!name && rawEmail) {
    name = rawEmail.split("@")[0].trim();
  }
  if (!name) return "Cu****";

  // Clean special characters
  const clean = name.replace(/[^a-zA-Z0-9\s]/g, "").trim();
  const token = clean.split(/\s+/)[0] || name;

  if (token.length <= 2) {
    return token.toUpperCase() + "****";
  }
  if (token.length <= 4) {
    return token.slice(0, 2) + "****";
  }

  // Format first 2 letters + **** + last letter
  const first = token.slice(0, 2);
  const last = token.slice(-1);
  return `${first}****${last}`;
}

export function useLiveOrders() {
  const [orders, setOrders] = useState<LiveOrderItem[]>([]);

  // STRICT RULE: Query ONLY real customer orders where status has been changed to 'completed'
  const loadCompletedOrders = useCallback(async () => {
    try {
      // 1. Fetch completed product_orders (only real completed orders)
      const { data: standardOrders, error: poErr } = await supabase
        .from("product_orders")
        .select("id, product_name, package_name, price, user_name, user_email, status, created_at, completed_at")
        .eq("status", "completed")
        .order("completed_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(20);

      if (poErr) {
        console.warn("Error fetching completed product orders:", poErr);
      }

      // 2. Fetch completed ug_mlbb_orders (only real completed orders)
      const { data: ugOrders, error: ugErr } = await (supabase as any)
        .from("ug_mlbb_orders")
        .select("id, product_name, player_name, final_price, sell_price, status, created_at, completed_at")
        .in("status", ["completed", "success"])
        .order("completed_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(20);

      if (ugErr) {
        console.warn("Error fetching completed ug orders:", ugErr);
      }

      const realOrders: LiveOrderItem[] = [];

      if (standardOrders && standardOrders.length > 0) {
        for (const o of standardOrders) {
          realOrders.push({
            id: `po-${o.id}`,
            maskedName: maskCustomerName(o.user_name, o.user_email),
            packageName: formatProductPackage(o.product_name, o.package_name),
            amount: Math.round(Number(o.price) || 0),
            currency: "NPR",
            timestamp: o.completed_at || o.created_at || new Date().toISOString(),
          });
        }
      }

      if (ugOrders && ugOrders.length > 0) {
        for (const o of ugOrders) {
          realOrders.push({
            id: `ug-${o.id}`,
            maskedName: maskCustomerName(o.player_name, null),
            packageName: formatProductPackage("Mobile Legends", o.product_name),
            amount: Math.round(Number(o.final_price ?? o.sell_price) || 0),
            currency: "NPR",
            timestamp: o.completed_at || o.created_at || new Date().toISOString(),
          });
        }
      }

      // Sort newest completed first
      realOrders.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

      // Strictly set only real completed orders
      setOrders(realOrders.slice(0, 20));
    } catch (err) {
      console.warn("Could not fetch completed live orders:", err);
    }
  }, []);

  useEffect(() => {
    loadCompletedOrders();

    // Real-time subscription to product_orders: listen for admin changing status to 'completed'
    const channel1 = supabase
      .channel("live-ticker-product-orders")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "product_orders",
        },
        (payload: any) => {
          const row = payload.new;
          if (!row) return;

          // STRICT RULE: Only show if status is completed
          if (row.status === "completed") {
            const completedOrder: LiveOrderItem = {
              id: `po-${row.id}`,
              maskedName: maskCustomerName(row.user_name, row.user_email),
              packageName: formatProductPackage(row.product_name, row.package_name),
              amount: Math.round(Number(row.price) || 0),
              currency: "NPR",
              timestamp: row.completed_at || row.created_at || new Date().toISOString(),
            };

            setOrders((prev) => {
              const withoutThis = prev.filter((o) => o.id !== `po-${row.id}`);
              return [completedOrder, ...withoutThis].slice(0, 20);
            });
          } else {
            // If order was changed from completed to another status, remove it from ticker
            setOrders((prev) => prev.filter((o) => o.id !== `po-${row.id}`));
          }
        }
      )
      .subscribe();

    // Real-time subscription to ug_mlbb_orders: listen for status changes to completed
    const channel2 = supabase
      .channel("live-ticker-ug-orders")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "ug_mlbb_orders",
        },
        (payload: any) => {
          const row = payload.new;
          if (!row) return;

          // STRICT RULE: Only show if status is completed or success
          if (row.status === "completed" || row.status === "success") {
            const completedOrder: LiveOrderItem = {
              id: `ug-${row.id}`,
              maskedName: maskCustomerName(row.player_name, null),
              packageName: formatProductPackage("Mobile Legends", row.product_name),
              amount: Math.round(Number(row.final_price ?? row.sell_price) || 0),
              currency: "NPR",
              timestamp: row.completed_at || row.created_at || new Date().toISOString(),
            };

            setOrders((prev) => {
              const withoutThis = prev.filter((o) => o.id !== `ug-${row.id}`);
              return [completedOrder, ...withoutThis].slice(0, 20);
            });
          } else {
            setOrders((prev) => prev.filter((o) => o.id !== `ug-${row.id}`));
          }
        }
      )
      .subscribe();

    // Immediate local window event listener: triggered instantly when admin completes an order in admin panel
    const handleLocalOrderCompleted = (e: any) => {
      if (e.detail) {
        const d = e.detail;
        const newOrder: LiveOrderItem = {
          id: d.id || `local-${Date.now()}`,
          maskedName: maskCustomerName(d.customerName || d.userName, d.userEmail),
          packageName: formatProductPackage(d.productName, d.packageName),
          amount: Math.round(Number(d.amount || d.price) || 0),
          currency: "NPR",
          timestamp: new Date().toISOString(),
        };

        setOrders((prev) => {
          const withoutThis = prev.filter((o) => o.id !== newOrder.id);
          return [newOrder, ...withoutThis].slice(0, 20);
        });
      }
    };

    window.addEventListener("baba:order_completed", handleLocalOrderCompleted);

    return () => {
      supabase.removeChannel(channel1);
      supabase.removeChannel(channel2);
      window.removeEventListener("baba:order_completed", handleLocalOrderCompleted);
    };
  }, [loadCompletedOrders]);

  return orders;
}
