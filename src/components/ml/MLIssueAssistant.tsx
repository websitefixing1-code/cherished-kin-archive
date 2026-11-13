import { useState } from "react";
import { LifeBuoy, Loader2, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { analyzeMlIssue } from "@/lib/mlIssueHelper.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function MLIssueAssistant() {
  const { user } = useAuth();
  const [issue, setIssue] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setAnswer(null);
    if (issue.trim().length < 10) return setError("Please describe the problem in a bit more detail.");
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return setError("Please sign in to check your order.");
    setLoading(true);
    try {
      const r = await analyzeMlIssue({ data: { accessToken: token, issue: issue.trim(), orderNumber: orderNumber.trim() || undefined } });
      if (r.ok) setAnswer(r.answer);
      else setError(r.message);
    } catch {
      setError("We couldn't analyze your issue right now. Please contact support.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-5 space-y-3">
      <div className="flex items-center gap-2">
        <LifeBuoy className="h-5 w-5 text-primary" />
        <h2 className="font-semibold text-foreground">Problem with a payment or top-up?</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Describe what happened. Our assistant checks your recent Mobile Legends orders and payments and tells you what to do next.
      </p>
      {!user ? (
        <p className="text-sm text-muted-foreground">Please sign in to use the assistant.</p>
      ) : (
        <>
          <Input
            aria-label="Order number (optional)"
            placeholder="Order number (optional)"
            value={orderNumber}
            maxLength={60}
            onChange={(e) => setOrderNumber(e.target.value)}
          />
          <Textarea
            aria-label="Describe your issue"
            placeholder="e.g. I paid by QR 20 minutes ago but haven't received my diamonds"
            value={issue}
            maxLength={1500}
            rows={3}
            onChange={(e) => setIssue(e.target.value)}
          />
          <Button onClick={submit} disabled={loading} className="w-full sm:w-auto">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {loading ? "Checking your order..." : "Check my issue"}
          </Button>
        </>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {answer && (
        <div className="rounded-lg bg-muted/50 p-3 text-sm text-foreground whitespace-pre-wrap">{answer}</div>
      )}
    </div>
  );
}
