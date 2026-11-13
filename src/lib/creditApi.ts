import { supabase } from "@/integrations/supabase/client";
import { getUniversalOrderId } from "@/lib/orderIdService";

export interface CreditRequest {
  request_id: string;
  credits: number;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  processed_at?: string;
  remarks?: string;
  user_name?: string;
  user_email?: string;
}

// Normalized credit history entry for display
export interface CreditHistoryEntry {
  id?: string;
  order_id?: string;
  ordernumber: string;
  credits: number;
  amount?: number;
  status: string;
  payment_status?: string;
  product_name?: string | null;
  purpose?: string | null;
  created_at?: string;
}

// Normalized format for the app
export interface CreditBalance {
  email: string;
  credit: number;
}

export interface WalletTransactionEntry {
  id: string;
  category: "spent" | "added";
  title: string;
  amount: number;
  orderId: string;
  date: string;
  status: string;
  raw?: Record<string, unknown>;
}

// Submit payment request with screenshot
export const submitPaymentRequest = async (
  amount: number,
  credits: number,
  remarks: string,
  screenshot: File
): Promise<{ success: boolean; message: string; request_id?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // 1. Upload screenshot to storage
    const fileExt = screenshot.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('payment-screenshots')
      .upload(fileName, screenshot);

    if (uploadError) throw uploadError;

    // 2. Get public URL (for admins to view)
    const { data: { publicUrl } } = supabase.storage
      .from('payment-screenshots')
      .getPublicUrl(fileName);

    // 3. Insert payment request
    const { data, error } = await supabase
      .from('payment_requests')
      .insert({
        user_id: user.id,
        amount,
        credits,
        remarks,
        screenshot_url: publicUrl,
        screenshot_path: fileName,
        user_email: user.email || '',
        user_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
      })
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      message: 'Payment request submitted successfully',
      request_id: data.id
    };
  } catch (error: any) {
    console.error('Submit payment request error:', error);
    return {
      success: false,
      message: error.message || 'Failed to submit payment request'
    };
  }
};

// Fetch user's payment requests
export const fetchUserPaymentRequests = async (): Promise<CreditHistoryEntry[]> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('payment_requests')
      .select('id, amount, credits, status, created_at, admin_remarks')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(req => ({
      ordernumber: req.id.slice(0, 8).toUpperCase(),
      credits: req.credits,
      status: req.status
    }));
  } catch (error) {
    console.error('Fetch payment requests error:', error);
    return [];
  }
};

// Fetch the user's QR payment history (new payment system)
export const fetchUserPayments = async (): Promise<CreditHistoryEntry[]> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await (supabase as any)
      .from('payments')
      .select('id, order_id, amount, payment_status, purpose, product_name, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);

    if (error) throw error;

    return (data || []).map((p: any) => ({
      id: p.id,
      order_id: p.order_id,
      ordernumber: p.order_id,
      credits: Number(p.amount || 0),
      amount: Number(p.amount || 0),
      status: String(p.payment_status || "PENDING").toLowerCase(),
      payment_status: String(p.payment_status || "PENDING").toUpperCase(),
      product_name: p.product_name,
      purpose: p.purpose,
      created_at: p.created_at,
    }));
  } catch (error) {
    console.error('Fetch payments error:', error);
    return [];
  }
};

/**
 * Fetch strictly wallet-balance transactions:
 * 1. Spent Balance: orders successfully paid using wallet balance (excluding direct QR/card payments)
 * 2. Added Balance: money successfully added to wallet (top-ups, manual approved top-ups, admin wallet credits)
 */
export const fetchUserWalletTransactions = async (): Promise<WalletTransactionEntry[]> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const [ordersRes, paymentsRes, requestsRes, txsRes] = await Promise.all([
      // 1. Orders for "Spent Balance": orders successfully paid using wallet balance
      (supabase as any)
        .from("product_orders")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(200),

      // 2. Automated payments for "Added Balance": wallet top-ups
      (supabase as any)
        .from("payments")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(200),

      // 3. Manual top-up requests (approved)
      (supabase as any)
        .from("payment_requests")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100),

      // 4. Admin wallet adjustments / balance credits (completed)
      (supabase as any)
        .from("payment_transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);

    const items: WalletTransactionEntry[] = [];
    const seenIds = new Set<string>();

    // 1. Process Spent Balance: orders successfully paid using wallet balance
    const orders = ordersRes.data || [];
    for (const o of orders) {
      const method = String(o.payment_method || "").toLowerCase();
      const credits = Number(o.credits_deducted || 0);
      const isDirect =
        method === "direct" ||
        method === "qr pay" ||
        method === "direct_qr" ||
        method === "direct payment";

      // Discard direct QR payment purchases
      if (isDirect && credits <= 0) continue;

      // Must be paid via wallet credits
      const isWalletPaid =
        credits > 0 ||
        method === "wallet" ||
        method === "credit" ||
        method === "wallet pay" ||
        method === "baba wallet";
      if (!isWalletPaid) continue;

      // Exclude failed/cancelled orders where no credits were actually deducted
      const statusLower = String(o.status || "").toLowerCase();
      if ((statusLower === "failed" || statusLower === "cancelled") && credits <= 0) {
        continue;
      }

      const orderRef = getUniversalOrderId(o.order_number) || o.order_number || o.id;
      const key = `spent-${orderRef}`;
      if (seenIds.has(key)) continue;
      seenIds.add(key);

      const amountVal = credits > 0 ? credits : Number(o.price || o.final_price || 0);

      items.push({
        id: o.id || key,
        category: "spent",
        title: `${o.product_name || "Game Product"}${o.package_name ? ` · ${o.package_name}` : ""}`,
        amount: amountVal,
        orderId: orderRef,
        date: o.created_at,
        status: o.status ? o.status.charAt(0).toUpperCase() + o.status.slice(1) : "Completed",
        raw: o,
      });
    }

    // 2. Process Added Balance: money successfully added to wallet
    // a) From payments table (purpose = topup / wallet_topup)
    const payments = paymentsRes.data || [];
    for (const p of payments) {
      const purpose = String(p.purpose || "").toLowerCase();
      // Only wallet top-ups, never direct product payments
      const isTopup =
        purpose === "topup" ||
        purpose === "wallet_topup" ||
        (!p.product_name && purpose !== "product");
      if (!isTopup) continue;

      const pStatus = String(p.payment_status || p.status || "").toUpperCase();
      const isSuccess = /SUCCESS|COMPLETED|PAID|CONFIRMED/.test(pStatus);
      if (!isSuccess) continue; // Only successful wallet loads

      const orderRef =
        getUniversalOrderId(p.order_id) || p.order_id || p.provider_reference || p.id;
      const key = `added-${orderRef}`;
      if (seenIds.has(key)) continue;
      seenIds.add(key);

      items.push({
        id: p.id || key,
        category: "added",
        title: "Wallet top-up",
        amount: Number(p.amount || 0),
        orderId: orderRef,
        date: p.created_at,
        status: "Completed",
        raw: p,
      });
    }

    // b) From manual payment_requests (status = approved)
    const requests = requestsRes.data || [];
    for (const r of requests) {
      if (String(r.status || "").toLowerCase() !== "approved") continue;

      const orderRef = getUniversalOrderId(r.id) || `PR-${r.id.slice(0, 8).toUpperCase()}`;
      const key = `added-${orderRef}`;
      if (seenIds.has(key)) continue;
      seenIds.add(key);

      items.push({
        id: r.id || key,
        category: "added",
        title: "Wallet top-up (Manual)",
        amount: Number(r.amount || r.credits || 0),
        orderId: orderRef,
        date: r.created_at,
        status: "Approved",
        raw: r,
      });
    }

    // c) From payment_transactions (admin wallet balance additions)
    const txs = txsRes.data || [];
    for (const tx of txs) {
      const creditsNum = Number(tx.credits || 0);
      const isCredit =
        (creditsNum > 0 || tx.metadata?.action === "CREDIT") &&
        !/debit|remove/i.test(String(tx.metadata?.action || ""));
      const isSuccess = /COMPLET|SUCCESS/i.test(String(tx.status || ""));
      if (!isCredit || !isSuccess) continue;

      const orderRef = tx.identifier || tx.id;
      const key = `added-${orderRef}`;
      if (seenIds.has(key)) continue;
      seenIds.add(key);

      items.push({
        id: tx.id || key,
        category: "added",
        title: String(tx.metadata?.reason || "Admin wallet credit"),
        amount: Number(tx.amount || creditsNum || 0),
        orderId: orderRef,
        date: tx.created_at,
        status: "Completed",
        raw: tx,
      });
    }

    // Sort descending by date
    return items.sort((a, b) => +new Date(b.date) - +new Date(a.date));
  } catch (error) {
    console.error("Fetch wallet transactions error:", error);
    return [];
  }
};

// Fetch user's credit balance from profiles
export const fetchUserBalance = async (): Promise<number> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return 0;

    const { data, error } = await supabase
      .from('profiles')
      .select('balance')
      .eq('id', user.id)
      .single();

    if (error) throw error;
    return data?.balance || 0;
  } catch (error) {
    console.error('Fetch balance error:', error);
    return 0;
  }
};

// Ensure sufficient balance before allowing purchase
export const ensureSufficientBalance = async (required: number): Promise<{ ok: boolean; balance: number }> => {
  const balance = await fetchUserBalance();
  return { ok: balance >= required, balance };
};

// Delete payment request (admin only) with storage cleanup
export const deletePaymentRequest = async (
  requestId: string
): Promise<{ success: boolean; message: string }> => {
  try {
    // Call database function to delete record
    const { data, error } = await supabase.rpc('delete_payment_request', {
      request_id: requestId
    });

    if (error) throw error;

    const result = data as { success: boolean; message: string; screenshot_path: string | null };
    
    // Delete screenshot from storage if exists
    if (result.screenshot_path) {
      const { error: storageError } = await supabase.storage
        .from('payment-screenshots')
        .remove([result.screenshot_path]);
      
      if (storageError) {
        console.warn('Failed to delete screenshot:', storageError);
        // Don't throw error - record is already deleted
      }
    }

    return {
      success: true,
      message: 'Payment request and screenshot deleted successfully'
    };
  } catch (error: any) {
    console.error('Delete payment request error:', error);
    return {
      success: false,
      message: error.message || 'Failed to delete payment request'
    };
  }
};




