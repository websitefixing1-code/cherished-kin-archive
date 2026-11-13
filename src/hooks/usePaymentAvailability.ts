import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function usePaymentAvailability() {
  return useQuery({
    queryKey: ["payment-method-availability"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("payment_method_status")
        .select("method,enabled,message").eq("method", "qr_pay").single();
      if (error) throw error;
      return data as { method: string; enabled: boolean; message: string | null };
    },
    refetchInterval: 15000,
    staleTime: 10000,
  });
}