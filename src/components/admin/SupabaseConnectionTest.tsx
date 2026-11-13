import { useState } from "react";
import { CheckCircle2, XCircle, Loader2, Database, KeyRound, Eye, EyeOff, PlugZap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Check = { ok: boolean; message: string; detail?: string };
type Result = { success: boolean; projectRef: string; token: Check; database: Check };

function CheckRow({ icon: Icon, title, check }: { icon: typeof Database; title: string; check: Check }) {
  return (
    <div
      className={`flex gap-3 rounded-lg border p-3 ${
        check.ok ? "border-primary/40 bg-primary/5" : "border-destructive/40 bg-destructive/5"
      }`}
    >
      {check.ok ? (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
      ) : (
        <XCircle className="h-5 w-5 shrink-0 text-destructive" />
      )}
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Icon className="h-4 w-4" /> {title}
        </p>
        <p className="text-sm text-muted-foreground">{check.message}</p>
        {check.detail && <p className="mt-1 break-all text-xs text-muted-foreground/80">{check.detail}</p>}
      </div>
    </div>
  );
}

export function SupabaseConnectionTest() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runTest = async (useSavedCredentials: boolean) => {
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const { data } = await supabase.auth.getSession();
      const access = data.session?.access_token;
      if (!access) throw new Error("Please sign in as an administrator first.");
      const res = await fetch(
        useSavedCredentials
          ? "/api/admin/test-saved-supabase-connection"
          : "/api/admin/test-supabase-connection",
        {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${access}` },
        body: useSavedCredentials ? "{}" : JSON.stringify({ token, dbPassword: password }),
        },
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Test failed");
      setResult(json);
    } catch (e: any) {
      setError(e instanceof Error ? e.message : "The connection test could not be completed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5 rounded-xl border border-border bg-card p-5">
      <div>
        <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <PlugZap className="h-5 w-5 text-primary" /> External Supabase Connection
        </h3>
        <p className="text-sm text-muted-foreground">
          Test securely saved credentials, or enter values below for a one-time check. Saved values stay server-side.
        </p>
      </div>

      <Button onClick={() => void runTest(true)} disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlugZap className="h-4 w-4" />}
        {loading ? "Testing…" : "Test Saved Credentials"}
      </Button>

      <div className="space-y-2">
        <Label htmlFor="sb-token">Management API token</Label>
        <Input
          id="sb-token"
          type={show ? "text" : "password"}
          placeholder="sbp_..."
          value={token}
          onChange={(e) => setToken(e.target.value)}
          autoComplete="off"
        />
        <p className="text-xs text-muted-foreground">Supabase Dashboard → Account → Access Tokens</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="sb-pass">Database password</Label>
        <Input
          id="sb-pass"
          type={show ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="off"
        />
        <p className="text-xs text-muted-foreground">Project Settings → Database → Database password</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void runTest(false)} disabled={loading || !token || !password}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlugZap className="h-4 w-4" />}
          {loading ? "Testing…" : "Test Entered Credentials"}
        </Button>
        <Button variant="outline" type="button" onClick={() => setShow((s) => !s)}>
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {show ? "Hide" : "Show"}
        </Button>
      </div>

      {error && (
        <div className="flex gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          <XCircle className="h-5 w-5 shrink-0" /> {error}
        </div>
      )}

      {result && (
        <div className="space-y-3">
          <div
            className={`rounded-lg p-3 text-sm font-semibold ${
              result.success ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"
            }`}
          >
            {result.success
              ? `Connection successful — project ${result.projectRef} is reachable and both credentials are correct.`
              : "Connection failed — see the details below."}
          </div>
          <CheckRow icon={KeyRound} title="API token" check={result.token} />
          <CheckRow icon={Database} title="Database password" check={result.database} />
        </div>
      )}
    </div>
  );
}
