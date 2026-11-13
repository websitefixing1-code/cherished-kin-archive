import { supabase } from "@/integrations/supabase/client";

export interface UserSummaryStats {
  completedOrdersCount: number;
  totalSpent: number;
  walletBalance: number;
  rewardCoins: number;
  memberSinceFormatted: string;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
}

/**
 * Fetch real-time summary statistics for a specific user from the database
 */
export async function fetchUserSummaryStats(
  userId: string,
  userEmail: string,
  profileCreatedAt?: string,
  profileBalance?: number,
  profileWinningsBalance?: number,
  deactivatedAt?: string | null
): Promise<UserSummaryStats> {
  let completedOrdersCount = 0;
  let totalSpent = 0;

  try {
    // Query completed orders from product_orders
    const { data: orders, error: ordersErr } = await supabase
      .from("product_orders")
      .select("price, status")
      .or(`user_id.eq.${userId},user_email.eq.${userEmail}`);

    if (!ordersErr && orders) {
      const completed = orders.filter(
        (o) => o.status === "completed" || o.status === "confirmed"
      );
      completedOrdersCount = completed.length;
      totalSpent = completed.reduce((sum, o) => sum + Number(o.price || 0), 0);
    }
  } catch (err) {
    console.warn("Could not fetch product_orders for user stats:", err);
  }

  // Determine registration date formatted (e.g., "14 Jan 2024")
  let memberSinceFormatted = "Recent";
  if (profileCreatedAt) {
    try {
      const d = new Date(profileCreatedAt);
      memberSinceFormatted = d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      memberSinceFormatted = profileCreatedAt.slice(0, 10);
    }
  }

  const status: "ACTIVE" | "INACTIVE" | "SUSPENDED" = deactivatedAt
    ? "SUSPENDED"
    : "ACTIVE";

  return {
    completedOrdersCount,
    totalSpent,
    walletBalance: Number(profileBalance || 0),
    rewardCoins: Number(profileWinningsBalance || 0),
    memberSinceFormatted,
    status,
  };
}

/**
 * Update user's name in profiles
 */
export async function updateUserName(
  userId: string,
  newName: string
): Promise<{ success: boolean; error?: string }> {
  if (!newName.trim()) {
    return { success: false, error: "Name cannot be empty." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: newName.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Adjust user wallet balance (+ADD or -REMOVE) with server-side validation and transaction logging
 */
export async function adjustUserWalletBalance(params: {
  userId: string;
  userEmail: string;
  mode: "add" | "remove";
  amount: number;
  reason?: string;
  adminId?: string;
}): Promise<{
  success: boolean;
  newBalance?: number;
  previousBalance?: number;
  error?: string;
}> {
  const { userId, userEmail, mode, amount, reason } = params;

  if (isNaN(amount) || amount <= 0) {
    return { success: false, error: "Amount must be a positive number greater than 0." };
  }

  // 1. Fetch latest balance directly from database to prevent stale client state
  const { data: profile, error: fetchErr } = await supabase
    .from("profiles")
    .select("balance")
    .eq("id", userId)
    .single();

  if (fetchErr || !profile) {
    return { success: false, error: fetchErr?.message || "User profile not found." };
  }

  const currentBalance = Number(profile.balance || 0);

  // 2. Validate sufficient funds for removal
  if (mode === "remove" && currentBalance < amount) {
    return {
      success: false,
      error: `Cannot remove NPR ${amount.toLocaleString()}. Current balance is only NPR ${currentBalance.toLocaleString()}.`,
    };
  }

  // 3. Calculate new balance
  const rawNewBalance = mode === "add" ? currentBalance + amount : currentBalance - amount;
  const newBalance = Number(rawNewBalance.toFixed(2));

  // 4. Update balance in database
  const { error: updateErr } = await supabase
    .from("profiles")
    .update({
      balance: newBalance,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (updateErr) {
    return { success: false, error: updateErr.message };
  }

  const timestamp = new Date().toISOString();
  const txRef = `WALLET-ADJ-${Date.now().toString(36).toUpperCase()}`;

  // 5. Insert audit log into wallet_activity_logs
  try {
    await supabase.from("wallet_activity_logs").insert({
      action: mode === "add" ? "ADMIN_CREDIT" : "ADMIN_DEBIT",
      balance_before: currentBalance,
      balance_after: newBalance,
      coins_used: amount,
      order_number: txRef,
      error_message: reason ? `Admin note: ${reason}` : `Manual admin ${mode} adjustment`,
    });
  } catch (logErr) {
    console.warn("Could not write to wallet_activity_logs:", logErr);
  }

  // 6. Insert audit record into payment_transactions
  try {
    await supabase.from("payment_transactions").insert({
      user_id: userId,
      user_email: userEmail,
      amount: amount,
      credits: mode === "add" ? amount : -amount,
      currency: "NPR",
      identifier: txRef,
      payment_gateway: "admin_adjustment",
      status: "COMPLETED",
      metadata: {
        action: mode === "add" ? "CREDIT" : "DEBIT",
        previous_balance: currentBalance,
        new_balance: newBalance,
        reason: reason || (mode === "add" ? "Manual top-up" : "Balance reduction"),
        created_at: timestamp,
      },
    });
  } catch (txErr) {
    console.warn("Could not write to payment_transactions:", txErr);
  }

  return {
    success: true,
    previousBalance: currentBalance,
    newBalance,
  };
}
