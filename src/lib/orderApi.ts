import { supabase } from "@/integrations/supabase/client";
import { generateUniqueOrderId, isUniversalOrderId } from "@/lib/orderIdService";
import { resolveOrderCostRate } from "@/lib/orderCalculationService";

export interface OrderInput {
  order_number: string;
  product_category: 'freefire' | 'tiktok' | 'netflix' | 'garena' | 'youtube' | 'smilecoin' | 'chatgpt' | 'unipin' | 'other' | 'design' | 'mobile_legends' | 'roblox' | 'pubg';
  product_name: string;
  package_name: string;
  quantity: number;
  price: number;
  product_details: Record<string, any>;
  coupon_code?: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  user_email: string;
  user_name: string | null;
  product_category: string;
  product_name: string;
  package_name: string;
  quantity: number;
  price: number;
  product_details: Record<string, any>;
  status: 'pending' | 'confirmed' | 'canceled' | 'processing' | 'completed';
  payment_method: string;
  credits_deducted: number;
  created_at: string;
  updated_at: string;
  confirmed_at: string | null;
  completed_at: string | null;
  canceled_at: string | null;
  reviewed_by: string | null;
  admin_remarks: string | null;
  cancellation_reason: string | null;
  metadata: Record<string, any>;
}

const mapUGOrderStatus = (status: unknown): Order['status'] => {
  switch (status) {
    case 'completed':
      return 'completed';
    case 'processing':
      return 'processing';
    case 'failed':
    case 'refunded':
    case 'cancelled':
      return 'canceled';
    case 'pending':
    case 'awaiting_payment':
    default:
      return 'pending';
  }
};

/**
 * Create a new order using atomic server-side function
 * Credits are deducted immediately at order placement
 */
export const createOrder = async (orderData: OrderInput): Promise<Order> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // Ensure order_number is in the required BGXXXXXX format
  let desiredOrderNumber = orderData.order_number;
  if (!desiredOrderNumber || !isUniversalOrderId(desiredOrderNumber)) {
    desiredOrderNumber = await generateUniqueOrderId();
  }

  try {
    // Call server-side place_order function (atomic transaction)
    const { data, error } = await supabase.rpc('place_order', {
      p_product_category: orderData.product_category,
      p_product_name: orderData.product_name,
      p_package_name: orderData.package_name,
      p_quantity: orderData.quantity,
      p_price: orderData.price,
      p_product_details: orderData.product_details,
      p_payment_method: 'credit',
      p_coupon_code: orderData.coupon_code || null,
    });

    if (error) throw error;

    // The database assigns the authoritative BG number; never invent a returned number
    // after an owner UPDATE rejected by RLS.

    // Automatically fetch and snapshot the exact product package cost rate from Product Management
    if (data && data.id) {
      try {
        const costRate = await resolveOrderCostRate(data as Order);
        const { error: costError } = await (supabase as any).rpc('snapshot_order_cost', {
          p_order_id: data.id, p_cost: costRate, p_package: data.package_name,
        });
        if (costError) console.warn('Cost snapshot failed', costError);
      } catch (costErr) {
        console.warn('Cost rate auto-fetch non-fatal error:', costErr);
      }
    }

    if (typeof window !== 'undefined' && data && (data.status === 'completed' || data.status === 'confirmed')) {
      window.dispatchEvent(new CustomEvent('baba:order_completed', {
        detail: {
          productName: data.product_name,
          packageName: data.package_name,
          amount: data.price,
          userName: data.user_name,
          userEmail: data.user_email || user.email,
        }
      }));
    }

    return data as Order;
  } catch (error: any) {
    // Re-throw with user-friendly message
    throw new Error(error.message || 'Failed to create order. Please try again.');
  }
};

/**
 * Fetch orders for the current user
 */
export const fetchUserOrders = async (): Promise<Order[]> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('product_orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;

  // Mobile Legends orders from the UG TopUps integration
  const { data: ug } = await (supabase as any)
    .from('ug_mlbb_orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  const mapped: Order[] = (ug ?? []).map((o: any) => ({
    id: o.id, order_number: o.order_number, user_id: o.user_id, user_email: user.email ?? '', user_name: null,
    product_category: 'mobile_legends', product_name: 'Mobile Legends Diamond', package_name: o.product_name,
    quantity: o.diamonds, price: Number(o.final_price ?? o.sell_price),
    product_details: { userId: o.uid, zoneId: o.zone_id, verified_ign: o.player_name },
    status: mapUGOrderStatus(o.status),
    payment_method: o.payment_method === 'direct' ? 'direct' : 'credit', credits_deducted: o.payment_method === 'direct' ? 0 : Number(o.final_price ?? o.sell_price), created_at: o.created_at, updated_at: o.updated_at,
    confirmed_at: null, completed_at: o.completed_at, canceled_at: o.failed_at ?? o.refunded_at,
    reviewed_by: null, admin_remarks: [o.coupon_code && `Coupon ${o.coupon_code} (-Rs ${o.coupon_discount})`, o.customer_refunded && 'Refunded to wallet credits', o.status === 'awaiting_payment' && 'Waiting for payment'].filter(Boolean).join(' · ') || null,
    cancellation_reason: o.error_message, metadata: { provider: 'ugtopups', ug_status: o.status },
  }));
  return [...((data as Order[]) || []), ...mapped].sort((a, b) => b.created_at.localeCompare(a.created_at));
};

/**
 * Fetch a single order by ID
 */
export const fetchOrderById = async (orderId: string): Promise<Order | null> => {
  const { data, error } = await supabase
    .from('product_orders')
    .select('*')
    .eq('id', orderId)
    .single();

  if (error) {
    console.error('Error fetching order:', error);
    return null;
  }
  return data as Order;
};

/**
 * Generate a universally unique order number in the required BGXXXXXX format:
 * Format: BG + exactly 6 numeric digits (e.g., BG152428).
 * Checks database for uniqueness across product orders AND wallet load transactions.
 */
export const generateOrderNumber = async (): Promise<string> => {
  return await generateUniqueOrderId();
};
