import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PaymentGatewaySettings } from "./PaymentGatewaySettings";
import { PaymentOperations } from "./PaymentOperations";
import { PaymentTechDetails } from "./PaymentTechDetails";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Loader2,
  QrCode,
  RefreshCw,
  Search,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { getUniversalOrderId } from "@/lib/orderIdService";
import {
  defaultPaymentPageSettings,
  getPaymentAnalytics,
  getPaymentPageSettings,
  listPayments,
  savePaymentPageSettings,
  type PaymentAnalytics,
  type PaymentPageSettings,
  type PaymentRecord,
  type PaymentStatus,
} from "@/lib/paymentApi";

type RangeKey =
  | "today"
  | "yesterday"
  | "7d"
  | "30d"
  | "this_month"
  | "last_month"
  | "this_year"
  | "custom";

const RANGE_LABELS: { key: RangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "this_month", label: "This month" },
  { key: "last_month", label: "Last month" },
  { key: "this_year", label: "This year" },
  { key: "custom", label: "Custom" },
];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

const resolveRange = (key: RangeKey, customFrom: string, customTo: string) => {
  const now = new Date();
  const today = startOfDay(now);
  switch (key) {
    case "today":
      return { start: today, end: addDays(today, 1) };
    case "yesterday":
      return { start: addDays(today, -1), end: today };
    case "7d":
      return { start: addDays(today, -6), end: addDays(today, 1) };
    case "30d":
      return { start: addDays(today, -29), end: addDays(today, 1) };
    case "this_month":
      return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: addDays(today, 1) };
    case "last_month":
      return {
        start: new Date(now.getFullYear(), now.getMonth() - 1, 1),
        end: new Date(now.getFullYear(), now.getMonth(), 1),
      };
    case "this_year":
      return { start: new Date(now.getFullYear(), 0, 1), end: addDays(today, 1) };
    case "custom":
      return {
        start: customFrom ? new Date(customFrom) : addDays(today, -29),
        end: customTo ? addDays(new Date(customTo), 1) : addDays(today, 1),
      };
  }
};

const money = (n: number) => `₹${Number(n || 0).toLocaleString()}`;

const STATUS_STYLES: Record<PaymentStatus, string> = {
  SUCCESS: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  PENDING: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  SCANNED: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  FAILED: "bg-red-500/15 text-red-400 border-red-500/30",
};

const StatusBadge = ({ status }: { status: PaymentStatus }) => (
  <Badge variant="outline" className={`${STATUS_STYLES[status]} font-medium`}>
    {status === "SCANNED" ? "QR Scanned" : status.charAt(0) + status.slice(1).toLowerCase()}
  </Badge>
);

const SummaryCard = ({
  label,
  value,
  change,
  icon,
}: {
  label: string;
  value: string;
  change?: number | null;
  icon: React.ReactNode;
}) => (
  <div className="rounded-xl border border-primary/15 bg-gradient-to-b from-[#080F1F] to-[#0A1224] p-4">
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-primary">{icon}</span>
    </div>
    <p className="text-2xl font-bold">{value}</p>
    {change !== null && change !== undefined && Number.isFinite(change) && (
      <p className={`text-xs mt-1 ${change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
        {change >= 0 ? "+" : ""}
        {change.toFixed(1)}% vs previous period
      </p>
    )}
  </div>
);

const InsightRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between py-2 border-b border-primary/10 last:border-0">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="text-sm font-semibold">{value}</span>
  </div>
);

export const PaymentManagement = () => {
  const [rangeKey, setRangeKey] = useState<RangeKey>("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "ALL">("ALL");
  const [minAmount, setMinAmount] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<PaymentRecord[]>([]);
  const [analytics, setAnalytics] = useState<PaymentAnalytics | null>(null);
  const [previousRevenue, setPreviousRevenue] = useState<number | null>(null);
  const [selected, setSelected] = useState<PaymentRecord | null>(null);

  const [settings, setSettings] = useState<PaymentPageSettings>(defaultPaymentPageSettings);
  const [savedSettings, setSavedSettings] = useState<PaymentPageSettings>(defaultPaymentPageSettings);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const range = useMemo(() => resolveRange(rangeKey, customFrom, customTo), [rangeKey, customFrom, customTo]);

  const load = async () => {
    setLoading(true);
    const startIso = range.start.toISOString();
    const endIso = range.end.toISOString();
    const spanMs = range.end.getTime() - range.start.getTime();
    const prevStart = new Date(range.start.getTime() - spanMs).toISOString();

    const [list, stats, prev] = await Promise.all([
      listPayments({ from: startIso, to: endIso, search: globalSearch, limit: 500 }),
      getPaymentAnalytics(startIso, endIso),
      getPaymentAnalytics(prevStart, startIso),
    ]);
    const num = (a: PaymentAnalytics | null): PaymentAnalytics | null =>
      a
        ? ({
            ...a,
            total_revenue: Number(a.total_revenue) || 0,
            total_transactions: Number(a.total_transactions) || 0,
            successful_payments: Number(a.successful_payments) || 0,
            pending_payments: Number(a.pending_payments) || 0,
            failed_payments: Number(a.failed_payments) || 0,
            pending_amount: Number(a.pending_amount) || 0,
            failed_amount: Number(a.failed_amount) || 0,
            average_payment: Number(a.average_payment) || 0,
            success_rate: Number(a.success_rate) || 0,
            qr_scanned_payments: Number(a.qr_scanned_payments) || 0,
            qr_scan_rate: Number(a.qr_scan_rate) || 0,
            scan_conversion: Number(a.scan_conversion) || 0,
            daily: (a.daily || []).map((d: any) => ({ ...d, revenue: Number(d.revenue) || 0 })),
          } as PaymentAnalytics)
        : null;
    setRows(list);
    setAnalytics(num(stats));
    setPreviousRevenue(prev ? Number(prev.total_revenue) || 0 : null);
    setLoading(false);
  };

  useEffect(() => {
    load();
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeKey, customFrom, customTo, globalSearch]);

  useEffect(() => {
    getPaymentPageSettings().then((s) => {
      setSettings(s);
      setSavedSettings(s);
    });
  }, []);

  const dirty = JSON.stringify(settings) !== JSON.stringify(savedSettings);

  const handleSave = async () => {
    setSaving(true);
    const result = await savePaymentPageSettings(settings);
    setSaving(false);
    if (result.success) {
      setSavedSettings(settings);
      toast.success("Payment page updated");
    } else {
      toast.error(result.error || "Could not save the changes");
    }
  };

  const filtered = useMemo(() => {
    const min = Number(minAmount);
    return rows.filter((r) => {
      if (statusFilter !== "ALL" && r.payment_status !== statusFilter) return false;
      if (minAmount && Number.isFinite(min) && r.amount < min) return false;
      return true;
    });
  }, [rows, statusFilter, minAmount]);

  const pageRows = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));

  const totalReceived = analytics?.total_revenue ?? 0;
  const revenueChange =
    previousRevenue && previousRevenue > 0
      ? ((totalReceived - previousRevenue) / previousRevenue) * 100
      : null;

  const exportCsv = () => {
    const header = ["Order ID", "Date", "Product", "Amount", "Status", "Remarks"];
    const lines = filtered.map((r) =>
      [
        r.order_id,
        new Date(r.created_at).toLocaleString(),
        r.product_name ?? r.purpose,
        r.amount,
        r.payment_status,
        (r.remarks ?? "").replace(/,/g, " "),
      ].join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const timeline = (p: PaymentRecord) =>
    [
      { label: "Created", at: p.created_at },
      { label: "QR Generated", at: p.qr_payload || p.payment_url ? p.created_at : null },
      { label: "QR Scanned", at: p.qr_scanned_at },
      { label: "Completed", at: p.completed_at },
    ].filter((s) => s.at);

  return (
    <div className="space-y-6 pb-28">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 -mx-4 px-4 py-3 bg-[#030712]/95 backdrop-blur border-b border-primary/10">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex-1">
            <h2 className="text-xl font-bold">Payment Management</h2>
            <p className="text-xs text-muted-foreground">
              Payments, performance and the customer payment page — all in one place.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={rangeKey} onValueChange={(v) => setRangeKey(v as RangeKey)}>
              <SelectTrigger className="w-[150px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RANGE_LABELS.map((r) => (
                  <SelectItem key={r.key} value={r.key}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {rangeKey === "custom" && (
              <>
                <Input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="h-9 w-[140px]"
                />
                <Input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="h-9 w-[140px]"
                />
              </>
            )}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search payments"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="h-9 pl-8 w-[200px]"
              />
            </div>
            <Button variant="outline" size="sm" onClick={load} className="h-9">
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv} className="h-9">
              <Download className="w-4 h-4 mr-1" /> Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <Tabs defaultValue="gateways" className="w-full">
        <TabsList className="flex flex-wrap h-auto justify-start mb-4">
          <TabsTrigger value="gateways">Gateway & Credentials</TabsTrigger>
          <TabsTrigger value="analytics">Transactions & Analytics</TabsTrigger>
          <TabsTrigger value="customizer">Customer Checkout Page</TabsTrigger>
          <TabsTrigger value="monitoring">Tests, Health & Alerts</TabsTrigger>
        </TabsList>

        <TabsContent value="gateways" className="mt-4">
          <PaymentGatewaySettings />
        </TabsContent>

        <TabsContent value="monitoring" className="mt-4"><PaymentOperations /></TabsContent>

        <TabsContent value="analytics" className="space-y-6 mt-4">
          {/* Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SummaryCard
          label="Total Received"
          value={money(totalReceived)}
          change={revenueChange}
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <SummaryCard
          label="Transactions"
          value={String(analytics?.total_transactions ?? 0)}
          icon={<QrCode className="w-4 h-4" />}
        />
        <SummaryCard
          label="Success Rate"
          value={`${(analytics?.success_rate ?? 0).toFixed(1)}%`}
          icon={<CheckCircle2 className="w-4 h-4" />}
        />
        <SummaryCard
          label="Average Payment"
          value={money(analytics?.average_payment ?? 0)}
          icon={<TrendingUp className="w-4 h-4" />}
        />
      </div>

      {/* Revenue chart */}
      <div className="rounded-xl border border-primary/15 bg-gradient-to-b from-[#080F1F] to-[#0A1224] p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Revenue performance</h3>
          <div className="flex gap-4 text-xs">
            <span className="text-emerald-400">{analytics?.successful_payments ?? 0} successful</span>
            <span className="text-amber-400">{analytics?.pending_payments ?? 0} pending</span>
            <span className="text-red-400">{analytics?.failed_payments ?? 0} failed</span>
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics?.daily ?? []}>
              <defs>
                <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="day" tick={{ fill: "#8B9AB5", fontSize: 11 }} />
              <YAxis tick={{ fill: "#8B9AB5", fontSize: 11 }} />
              <ReTooltip
                contentStyle={{ background: "#0A1224", border: "1px solid rgba(255,255,255,0.2)" }}
                formatter={(v: any) => money(Number(v))}
              />
              <Area type="monotone" dataKey="revenue" stroke="#FFFFFF" fill="url(#revFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights */}
      <div className="rounded-xl border border-primary/15 bg-gradient-to-b from-[#080F1F] to-[#0A1224] p-4">
        <h3 className="font-semibold mb-2">Payment insights</h3>
        <InsightRow label="Successful revenue" value={money(analytics?.total_revenue ?? 0)} />
        <InsightRow label="Pending amount" value={money(analytics?.pending_amount ?? 0)} />
        <InsightRow label="Failed amount" value={money(analytics?.failed_amount ?? 0)} />
        <InsightRow label="QR scan rate" value={`${(analytics?.qr_scan_rate ?? 0).toFixed(1)}%`} />
        <InsightRow
          label="Scan to payment conversion"
          value={`${(analytics?.scan_conversion ?? 0).toFixed(1)}%`}
        />
      </div>

      {/* Activity */}
      <div className="rounded-xl border border-primary/15 bg-gradient-to-b from-[#080F1F] to-[#0A1224] p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4">
          <h3 className="font-semibold flex-1">Payment activity</h3>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
            <SelectTrigger className="w-[150px] h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              <SelectItem value="SUCCESS">Successful</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="SCANNED">QR Scanned</SelectItem>
              <SelectItem value="FAILED">Failed</SelectItem>
            </SelectContent>
          </Select>
          <Input
            placeholder="Min amount"
            value={minAmount}
            onChange={(e) => setMinAmount(e.target.value)}
            className="h-9 w-[130px]"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : pageRows.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-10">
            No payments in this period.
          </p>
        ) : (
          <div className="space-y-2">
            {pageRows.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p)}
                className="w-full text-left rounded-lg border border-primary/10 bg-[#0A1224] p-3 hover:border-primary/30 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">
                      {p.product_name ?? (p.purpose === "topup" ? "Wallet top-up" : "Payment")}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono truncate">
                      Order {getUniversalOrderId(p.order_id)} · Remark {p.remarks || p.order_id}
                    </p>
                    {p.provider_reference && (
                      <p className="text-[11px] text-muted-foreground font-mono truncate">Txn {p.provider_reference}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold">{money(p.amount)}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {new Date(p.created_at).toLocaleString()}
                    </p>
                  </div>
                  <StatusBadge status={p.payment_status} />
                </div>
              </button>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <span className="text-xs text-muted-foreground">
              Page {page} of {totalPages} · {filtered.length} payments
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
      </TabsContent>

      {/* Customer payment experience */}
      <TabsContent value="customizer" className="mt-4">
      <div className="rounded-xl border border-primary/15 bg-gradient-to-b from-[#080F1F] to-[#0A1224] p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">Customer payment experience</h3>
          <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
            <Eye className="w-4 h-4 mr-1" /> Preview payment page
          </Button>
        </div>

        <Accordion type="multiple" className="w-full">
          <AccordionItem value="identity">
            <AccordionTrigger>Business identity</AccordionTrigger>
            <AccordionContent className="space-y-3">
              <div>
                <Label>Business name</Label>
                <Input
                  value={settings.business_name}
                  onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
                />
              </div>
              <div>
                <Label>Header text</Label>
                <Input
                  value={settings.header_text ?? ""}
                  onChange={(e) => setSettings({ ...settings, header_text: e.target.value })}
                />
              </div>
              <div>
                <Label>Logo image link</Label>
                <Input
                  value={settings.logo_url ?? ""}
                  onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="info">
            <AccordionTrigger>Payment information</AccordionTrigger>
            <AccordionContent className="space-y-3">
              <div>
                <Label>Amount label</Label>
                <Input
                  value={settings.amount_label}
                  onChange={(e) => setSettings({ ...settings, amount_label: e.target.value })}
                />
              </div>
              <div>
                <Label>Order label</Label>
                <Input
                  value={settings.order_label}
                  onChange={(e) => setSettings({ ...settings, order_label: e.target.value })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Show order remarks</Label>
                <Switch
                  checked={settings.show_remarks}
                  onCheckedChange={(v) => setSettings({ ...settings, show_remarks: v })}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="qr">
            <AccordionTrigger>QR experience</AccordionTrigger>
            <AccordionContent className="space-y-3">
              <div>
                <Label>QR heading</Label>
                <Input
                  value={settings.qr_heading}
                  onChange={(e) => setSettings({ ...settings, qr_heading: e.target.value })}
                />
              </div>
              <div>
                <Label>QR description</Label>
                <Input
                  value={settings.qr_description}
                  onChange={(e) => setSettings({ ...settings, qr_description: e.target.value })}
                />
              </div>
              <div>
                <Label>QR size</Label>
                <Select
                  value={settings.qr_size}
                  onValueChange={(v) => setSettings({ ...settings, qr_size: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <Label>Allow QR download</Label>
                <Switch
                  checked={settings.show_qr_download}
                  onCheckedChange={(v) => setSettings({ ...settings, show_qr_download: v })}
                />
              </div>
              <div>
                <Label>Download button text</Label>
                <Input
                  value={settings.qr_download_text}
                  onChange={(e) => setSettings({ ...settings, qr_download_text: e.target.value })}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="messages">
            <AccordionTrigger>Payment messages</AccordionTrigger>
            <AccordionContent className="space-y-4">
              {(["waiting_message", "scanned_message", "success_message", "failed_message"] as const).map(
                (key) => (
                  <div key={key} className="rounded-lg border border-primary/10 p-3 space-y-2">
                    <p className="text-sm font-semibold capitalize">
                      {key.replace("_message", "")} state
                    </p>
                    <Input
                      placeholder="Title"
                      value={settings[key].title}
                      onChange={(e) =>
                        setSettings({ ...settings, [key]: { ...settings[key], title: e.target.value } })
                      }
                    />
                    <Input
                      placeholder="Description"
                      value={settings[key].description}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          [key]: { ...settings[key], description: e.target.value },
                        })
                      }
                    />
                    <Input
                      placeholder="Button text"
                      value={settings[key].button}
                      onChange={(e) =>
                        setSettings({ ...settings, [key]: { ...settings[key], button: e.target.value } })
                      }
                    />
                  </div>
                ),
              )}
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="instructions">
            <AccordionTrigger>Customer instructions</AccordionTrigger>
            <AccordionContent>
              <Label>One instruction per line</Label>
              <Textarea
                rows={5}
                value={settings.instructions.join("\n")}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    instructions: e.target.value.split("\n").filter((l) => l.trim().length > 0),
                  })
                }
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="appearance">
            <AccordionTrigger>Appearance</AccordionTrigger>
            <AccordionContent className="space-y-3">
              <div>
                <Label>Primary colour</Label>
                <Input
                  type="color"
                  value={settings.primary_color}
                  onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                  className="h-10 w-24 p-1"
                />
              </div>
              <div>
                <Label>Theme</Label>
                <Select
                  value={settings.theme}
                  onValueChange={(v) => setSettings({ ...settings, theme: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="light">Light</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Page style</Label>
                <Select
                  value={settings.page_style}
                  onValueChange={(v) => setSettings({ ...settings, page_style: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="plain">Plain</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
      </TabsContent>
      </Tabs>

      {/* Details drawer */}
      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Payment details</SheetTitle>
          </SheetHeader>
          {selected && (
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{money(selected.amount)}</span>
                <StatusBadge status={selected.payment_status} />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-mono">{getUniversalOrderId(selected.order_id)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Product</span>
                  <span>{selected.product_name ?? selected.purpose}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Payment remark (in QR)</span>
                  <span className="font-mono text-right">{selected.remarks || selected.order_id}</span>
                </div>
                {selected.remarks && selected.remarks !== selected.order_id && (
                  <p className="text-[11px] text-amber-400">Older payment: remark differs from the Order ID.</p>
                )}
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Transaction / payment ID</span>
                  <span className="font-mono text-right break-all">{selected.provider_reference || "Not yet (waiting for gateway)"}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Payment type</span>
                  <span>{selected.purpose === "topup" ? "Wallet top-up" : selected.purpose === "mlbb" ? "Mobile Legends" : "Product purchase"}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Status</span>
                  <span>{selected.payment_status}{selected.qr_scanned ? " · QR scanned" : ""}</span>
                </div>
                {selected.user_id && (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Customer ID</span>
                    <span className="font-mono text-[11px] break-all text-right">{selected.user_id}</span>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Created</span>
                  <span>{new Date(selected.created_at).toLocaleString()}</span>
                </div>
                {selected.completed_at && (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Completed</span>
                    <span>{new Date(selected.completed_at).toLocaleString()}</span>
                  </div>
                )}
                {selected.failure_reason && (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Not completed</span>
                    <span className="text-red-400">{selected.failure_reason}</span>
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm font-semibold mb-2">Progress</p>
                <div className="space-y-3">
                  {timeline(selected).map((step) => (
                    <div key={step.label} className="flex items-start gap-3">
                      {selected.payment_status === "FAILED" && step.label === "Completed" ? (
                        <XCircle className="w-4 h-4 text-red-400 mt-0.5" />
                      ) : step.label === "Completed" ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5" />
                      ) : (
                        <Clock className="w-4 h-4 text-primary mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm">{step.label}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(step.at as string).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <PaymentTechDetails payment={selected} />
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Dummy preview */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Payment page preview</DialogTitle>
          </DialogHeader>
          <div className="rounded-xl border border-primary/20 bg-[#0A1224] p-4 space-y-3 text-center">
            <p className="text-sm font-semibold" style={{ color: settings.primary_color }}>
              {settings.business_name}
            </p>
            {settings.header_text && (
              <p className="text-xs text-muted-foreground">{settings.header_text}</p>
            )}
            <p className="text-xs text-muted-foreground">{settings.amount_label}</p>
            <p className="text-2xl font-bold">₹499</p>
            <div className="mx-auto w-32 h-32 rounded-lg bg-white/90 flex items-center justify-center">
              <QrCode className="w-16 h-16 text-black" />
            </div>
            <p className="text-sm font-medium">{settings.qr_heading}</p>
            <p className="text-xs text-muted-foreground">{settings.qr_description}</p>
            <p className="text-xs text-muted-foreground">
              {settings.order_label}: BG-PREVIEW-1234
            </p>
            {settings.show_qr_download && (
              <Button variant="outline" size="sm" className="w-full">
                {settings.qr_download_text}
              </Button>
            )}
            <div className="rounded-lg border border-primary/10 p-3 text-left">
              <p className="text-sm font-semibold">{settings.waiting_message.title}</p>
              <p className="text-xs text-muted-foreground">{settings.waiting_message.description}</p>
            </div>
            {settings.instructions.length > 0 && (
              <ul className="text-left text-xs text-muted-foreground space-y-1">
                {settings.instructions.map((i, idx) => (
                  <li key={idx}>• {i}</li>
                ))}
              </ul>
            )}
            <p className="text-[10px] text-muted-foreground">Preview uses sample data only.</p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sticky save bar */}
      {dirty && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-primary/20 bg-[#080F1F]/95 backdrop-blur px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
            <span className="text-sm">You have unsaved changes</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setSettings(savedSettings)}>
                Discard
              </Button>
              <Button size="sm" className="btn-cta" onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="w-4 h-4 mr-1 animate-spin" />} Save changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
