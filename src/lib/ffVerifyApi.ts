import { supabase } from "@/integrations/supabase/client";

export type FFVerifyResult =
  | { ok: true; name: string; region: string | null }
  | { ok: false; message: string };

const FALLBACK = "We couldn't check your Player ID right now. Please try again in a moment.";

export async function verifyFreeFirePlayer(playerId: string): Promise<FFVerifyResult> {
  try {
    const { data, error } = await supabase.functions.invoke("ff-verify", { body: { player_id: playerId } });
    if (error || !data) return { ok: false, message: FALLBACK };
    if (data.ok && data.name) return { ok: true, name: data.name, region: data.region ?? null };
    return { ok: false, message: data.message || FALLBACK };
  } catch {
    return { ok: false, message: FALLBACK };
  }
}
