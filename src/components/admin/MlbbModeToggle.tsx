import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { resolveMlbbAuto } from "@/lib/mlbbMode";

const db = supabase as any;

export const MlbbModeToggle = () => {
  const [auto, setAuto] = useState<boolean | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    db.from("mlbb_fulfillment_mode").select("auto_enabled, updated_at").eq("id", 1).maybeSingle()
      .then(({ data, error }: any) => { setAuto(resolveMlbbAuto(data, error)); setUpdatedAt(data?.updated_at ?? null); });
  }, []);

  const change = async (next: boolean) => {
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    const now = new Date().toISOString();
    const { error } = await db.from("mlbb_fulfillment_mode")
      .update({ auto_enabled: next, updated_by: u.user?.id ?? null, updated_at: now }).eq("id", 1);
    setBusy(false);
    if (error) return toast.error(error.message);
    setAuto(next); setUpdatedAt(now);
    toast.success(next ? "Automatic delivery is ON" : "Manual mode is ON. Complete orders in Order Management.");
  };

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div>
          <div className="flex items-center gap-2 font-semibold text-foreground">
            Mobile Legends Auto Delivery
            {auto !== null && <Badge variant={auto ? "default" : "secondary"}>{auto ? "Automatic" : "Manual"}</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">
            {auto === true
              ? "Paid orders are delivered automatically through the API."
              : "Orders stay Pending and are not sent to the API. Mark them completed in Order Management."}
            {updatedAt && ` · Changed ${new Date(updatedAt).toLocaleString()}`}
          </p>
        </div>
        <Switch checked={auto ?? false} disabled={auto === null || busy} onCheckedChange={change} aria-label="Mobile Legends auto delivery" />
      </CardContent>
    </Card>
  );
};
