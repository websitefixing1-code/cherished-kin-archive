import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CreditCard,
  Key,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import {
  fetchSecretsStatus,
  saveApiSecrets,
  type SecretItem,
} from "@/lib/apiSecretsClient";

export const PaymentGatewaySettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [secretsList, setSecretsList] = useState<SecretItem[]>([]);
  const [testResult, setTestResult] = useState<{
    tested: boolean;
    success?: boolean;
    isConfigured?: boolean;
    message?: string;
  }>({ tested: false });

  // Form states for Nepal API / Production
  const [nepalPub, setNepalPub] = useState("");
  const [nepalSec, setNepalSec] = useState("");
  const [showNepalPub, setShowNepalPub] = useState(false);
  const [showNepalSec, setShowNepalSec] = useState(false);

  // Form states for Nepal API / Sandbox
  const [nepalTestPub, setNepalTestPub] = useState("");
  const [nepalTestSec, setNepalTestSec] = useState("");
  const [showNepalTestPub, setShowNepalTestPub] = useState(false);
  const [showNepalTestSec, setShowNepalTestSec] = useState(false);

  // Form states for EZ2Topup
  const [ezToken, setEzToken] = useState("");
  const [ezSec, setEzSec] = useState("");
  const [showEzToken, setShowEzToken] = useState(false);
  const [showEzSec, setShowEzSec] = useState(false);

  const loadStatus = async () => {
    setLoading(true);
    try {
      const res = await fetchSecretsStatus();
      if (res.success) {
        setSecretsList(res.secrets);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load secrets status");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStatus();
  }, []);

  const isSecretConfigured = (name: string) => {
    return secretsList.some((s) => s.name === name && s.isConfigured);
  };

  const handleSaveAll = async () => {
    const toSave: { name: string; value: string }[] = [];

    if (nepalPub.trim()) toSave.push({ name: "Public key of Nepal api", value: nepalPub.trim() });
    if (nepalSec.trim()) toSave.push({ name: "Secret key", value: nepalSec.trim() });
    if (nepalTestPub.trim()) toSave.push({ name: "Public key test of Nepal api", value: nepalTestPub.trim() });
    if (nepalTestSec.trim()) toSave.push({ name: "Secret key test of Nepal api", value: nepalTestSec.trim() });
    if (ezToken.trim()) toSave.push({ name: "EZ2TOPUP_API_TOKEN", value: ezToken.trim() });
    if (ezSec.trim()) toSave.push({ name: "EZ2TOPUP_SECRET_KEY", value: ezSec.trim() });

    if (toSave.length === 0) {
      toast.error("Please enter at least one API key or secret to update.");
      return;
    }

    setSaving(true);
    try {
      const res = await saveApiSecrets(toSave);
      if (!res.success) {
        throw new Error(res.error || "Failed to save secrets");
      }

      toast.success(`Successfully saved ${toSave.length} credential(s)!`);
      // Clear sensitive inputs from local component memory
      setNepalPub("");
      setNepalSec("");
      setNepalTestPub("");
      setNepalTestSec("");
      setEzToken("");
      setEzSec("");

      await loadStatus();
      await handleTestGateway();
    } catch (err: any) {
      toast.error(err.message || "Failed to save credentials");
    } finally {
      setSaving(false);
    }
  };

  const handleTestGateway = async () => {
    setTesting(true);
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data, error } = await supabase.functions.invoke("payment-health", { body: { action: "gateway" } });
      if (error) throw new Error("The payment check could not finish. Open Payment Health Log for details or sign in again.");
      const row = data?.results?.[0];
      const res = { success: row?.ok === true, isConfigured: row?.ok === true, message: row?.ok ? "Ez2Topup generated a test QR. Payment and delivery are not tested." : row?.error_message ?? "Gateway did not answer." };
      setTestResult({
        tested: true,
        success: res.success,
        isConfigured: res.isConfigured,
        message: res.message || (res.success ? "Gateway responded OK" : "Gateway returned error"),
      });

      if (res.isConfigured) {
        toast.success("Test QR generated; no payment was made.");
      } else {
        toast.error(res.message);
      }
    } catch (err: any) {
      setTestResult({
        tested: true,
        success: false,
        isConfigured: false,
        message: err.message,
      });
      toast.error("Test failed: " + err.message);
    } finally {
      setTesting(false);
    }
  };

  const hasAnyKeyConfigured =
    isSecretConfigured("Public key of Nepal api") ||
    isSecretConfigured("Secret key") ||
    isSecretConfigured("EZ2TOPUP_API_TOKEN");

  return (
    <div className="space-y-6">
      {/* Top Banner & Status */}
      <div className="rounded-xl border border-primary/20 bg-gradient-to-r from-[#080F1F] via-[#0A1628] to-[#0A1F36] p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-base text-foreground">
                Payment Gateways & Payment API Credentials
              </h3>
              <Badge variant={hasAnyKeyConfigured ? "default" : "destructive"}>
                {hasAnyKeyConfigured ? "Configured" : "Action Required"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Manage your live payment credentials for customer checkouts, hosted payment links, and instant QR generation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleTestGateway}
              disabled={testing}
              className="text-xs"
            >
              {testing ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />}
              Test Gateway Status
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={loadStatus}
              disabled={loading}
              className="text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>

        {testResult.tested && (
          <div
            className={`mt-4 p-3 rounded-lg border text-xs flex items-center justify-between gap-3 ${
              testResult.isConfigured
                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                : "bg-red-500/10 border-red-500/25 text-red-300"
            }`}
          >
            <div className="flex items-center gap-2">
              {testResult.isConfigured ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              )}
              <span>{testResult.message}</span>
            </div>
            <span className="font-mono text-[11px] opacity-75">
              Status: {testResult.isConfigured ? "READY" : "INCOMPLETE"}
            </span>
          </div>
        )}
      </div>

      <Tabs defaultValue="nepal" className="w-full">
        <TabsList className="grid grid-cols-2 max-w-md">
          <TabsTrigger value="nepal">Nepal Hosted Gateway</TabsTrigger>
          <TabsTrigger value="ez2">EZ2Topup Gateway</TabsTrigger>
        </TabsList>

        {/* Tab 1: Nepal Payment Gateway */}
        <TabsContent value="nepal" className="space-y-4 mt-4">
          <Card className="border-primary/15 bg-card/60">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Nepal API Production Credentials</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Required for live Fonepay, eSewa, Khalti, and Banking checkout links.
                  </p>
                </div>
                <Badge variant={isSecretConfigured("Public key of Nepal api") ? "default" : "secondary"}>
                  {isSecretConfigured("Public key of Nepal api") ? "Configured in Supabase" : "Not Set"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center justify-between">
                  <span>Public Key (Production)</span>
                  <span className="text-xs text-muted-foreground font-mono">Public key of Nepal api</span>
                </label>
                <div className="relative">
                  <Input
                    type={showNepalPub ? "text" : "password"}
                    placeholder={
                      isSecretConfigured("Public key of Nepal api")
                        ? "•••••••••••••••••••••••• (Leave blank to keep existing)"
                        : "Enter Nepal API Public Key"
                    }
                    value={nepalPub}
                    onChange={(e) => setNepalPub(e.target.value)}
                    className="pr-10 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNepalPub(!showNepalPub)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showNepalPub ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center justify-between">
                  <span>Secret Key (Production)</span>
                  <span className="text-xs text-muted-foreground font-mono">Secret key</span>
                </label>
                <div className="relative">
                  <Input
                    type={showNepalSec ? "text" : "password"}
                    placeholder={
                      isSecretConfigured("Secret key")
                        ? "•••••••••••••••••••••••• (Leave blank to keep existing)"
                        : "Enter Nepal API Secret Key"
                    }
                    value={nepalSec}
                    onChange={(e) => setNepalSec(e.target.value)}
                    className="pr-10 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNepalSec(!showNepalSec)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showNepalSec ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-border/40 mt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Test / Sandbox Credentials (Optional)</p>
                    <p className="text-xs text-muted-foreground">Used for testing payments in development mode.</p>
                  </div>
                  <Badge variant={isSecretConfigured("Public key test of Nepal api") ? "default" : "secondary"}>
                    {isSecretConfigured("Public key test of Nepal api") ? "Test Key Set" : "No Test Key"}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">Public Key (Test)</label>
                    <div className="relative">
                      <Input
                        type={showNepalTestPub ? "text" : "password"}
                        placeholder="Public key test of Nepal api"
                        value={nepalTestPub}
                        onChange={(e) => setNepalTestPub(e.target.value)}
                        className="pr-9 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNepalTestPub(!showNepalTestPub)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showNepalTestPub ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">Secret Key (Test)</label>
                    <div className="relative">
                      <Input
                        type={showNepalTestSec ? "text" : "password"}
                        placeholder="Secret key test of Nepal api"
                        value={nepalTestSec}
                        onChange={(e) => setNepalTestSec(e.target.value)}
                        className="pr-9 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNepalTestSec(!showNepalTestSec)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showNepalTestSec ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: EZ2Topup Gateway */}
        <TabsContent value="ez2" className="space-y-4 mt-4">
          <Card className="border-primary/15 bg-card/60">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">EZ2Topup Payment API Credentials</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Required if your site routes hosted wallet checkouts through the EZ2Topup portal.
                  </p>
                </div>
                <Badge variant={isSecretConfigured("EZ2TOPUP_API_TOKEN") ? "default" : "secondary"}>
                  {isSecretConfigured("EZ2TOPUP_API_TOKEN") ? "Configured in Supabase" : "Not Set"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center justify-between">
                  <span>EZ2Topup API Token</span>
                  <span className="text-xs text-muted-foreground font-mono">EZ2TOPUP_API_TOKEN</span>
                </label>
                <div className="relative">
                  <Input
                    type={showEzToken ? "text" : "password"}
                    placeholder={
                      isSecretConfigured("EZ2TOPUP_API_TOKEN")
                        ? "•••••••••••••••••••••••• (Leave blank to keep existing)"
                        : "Enter EZ2Topup API Token"
                    }
                    value={ezToken}
                    onChange={(e) => setEzToken(e.target.value)}
                    className="pr-10 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEzToken(!showEzToken)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showEzToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center justify-between">
                  <span>EZ2Topup Secret Key</span>
                  <span className="text-xs text-muted-foreground font-mono">EZ2TOPUP_SECRET_KEY</span>
                </label>
                <div className="relative">
                  <Input
                    type={showEzSec ? "text" : "password"}
                    placeholder={
                      isSecretConfigured("EZ2TOPUP_SECRET_KEY")
                        ? "•••••••••••••••••••••••• (Leave blank to keep existing)"
                        : "Enter EZ2Topup Secret Key"
                    }
                    value={ezSec}
                    onChange={(e) => setEzSec(e.target.value)}
                    className="pr-10 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEzSec(!showEzSec)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showEzSec ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-primary/20 bg-[#080F1F]">
        <div className="text-xs text-muted-foreground">
          Credentials are encrypted and saved securely into your Supabase Edge Runtime.
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleSaveAll}
            disabled={saving}
            className="btn-cta text-sm font-semibold"
          >
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Lock className="w-4 h-4 mr-2" />}
            Save & Activate Payment Credentials
          </Button>
        </div>
      </div>
    </div>
  );
};
