import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { MLProductHeader } from "@/components/ml/MLProductHeader";
import { MLUserInputForm } from "@/components/ml/MLUserInputForm";
import { MLPackageSelector, type MLPackage } from "@/components/ml/MLPackageSelector";
import { MLOrderReview } from "@/components/ml/MLOrderReview";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle2 } from "lucide-react";
import { useLiveBalance } from "@/hooks/useLiveBalance";
import { callUG, money, type UGOrder } from "@/lib/ugMlbbApi";
import { createOrder, type Order } from "@/lib/orderApi";
import { generateUniqueOrderId } from "@/lib/orderIdService";
import { toast } from "sonner";
import { useNavigate, useSearchParams } from "@/lib/router-compat";
import { GamePageDescription } from "@/components/GamePageDescription";
import { MLIssueAssistant } from "@/components/ml/MLIssueAssistant";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";
import gameMl from "@/assets/product-ml.jpg";

type DeliveryState = "sending" | "processing" | "completed" | "manual" | "refunded" | "review";
type ProcessResult = { success: boolean; status?: string; manual?: boolean; refunded?: boolean; review?: boolean; error?: string };

const deliveryFromResult = (r: ProcessResult | null): DeliveryState => {
  if (!r) return "processing";
  if (r.status === "completed") return "completed";
  if (r.refunded || r.status === "canceled") return "refunded";
  if (r.manual) return "manual";
  if (r.review) return "review";
  return "processing";
};

const DELIVERY_COPY: Record<DeliveryState, { title: string; body: string }> = {
  sending: { title: "Order Placed!", body: "Sending your diamonds now…" },
  processing: { title: "Delivering…", body: "Your diamonds are on the way. This usually takes under a minute." },
  completed: { title: "Diamonds Delivered!", body: "Your top-up was delivered to your account." },
  manual: { title: "Order Placed!", body: "Our team will deliver this pack shortly." },
  review: { title: "Order Received", body: "Our team is checking this order. You will not be charged twice." },
  refunded: { title: "Order Refunded", body: "We couldn't deliver this pack right now." },
};

const MobileLegends = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { balance, fetchNow } = useLiveBalance();

  const [formData, setFormData] = useState({ userId: "", zoneId: "", whatsapp: "" });
  const [errors, setErrors] = useState<{ userId?: string; zoneId?: string }>({});
  const [selectedPackage, setSelectedPackage] = useState<MLPackage | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState<string>("");
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [delivery, setDelivery] = useState<DeliveryState>("sending");
  const [deliveryNote, setDeliveryNote] = useState<string | null>(null);

  const price = selectedPackage?.price ?? 0;

  const [player, setPlayer] = useState<{ name: string; key: string } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [autoMode, setAutoMode] = useState<boolean | null>(null);
  const verifyReq = useRef(0);
  const idKey = `${formData.userId.trim()}|${formData.zoneId.trim()}`;
  const verifiedName = autoMode === true && player && player.key === idKey ? player.name : null;

  useEffect(() => {
    let active = true;
    const loadMode = async () => {
      try {
        const r = await callUG<{ auto_enabled: boolean }>("processing-mode");
        if (active) setAutoMode(r.auto_enabled === true);
      } catch {
        if (active) setAutoMode(false);
      }
    };
    void loadMode();
    const timer = setInterval(() => { void loadMode(); }, 15000);
    window.addEventListener("focus", loadMode);
    return () => { active = false; clearInterval(timer); window.removeEventListener("focus", loadMode); };
  }, []);

  useEffect(() => {
    verifyReq.current++;
    setPlayer(null);
    setVerifying(false);
    setVerifyError(null);
  }, [autoMode]);

  const verifyPlayer = async () => {
    if (autoMode !== true || verifiedName) return;
    const uid = formData.userId.trim(), zone = formData.zoneId.trim();
    if (!/^\d{3,15}$/.test(uid) || !/^\d{1,8}$/.test(zone)) return;
    const req = ++verifyReq.current;
    setVerifying(true);
    setVerifyError(null);
    try {
      const r = await callUG<{ success: boolean; manual?: boolean; player_name?: string; message?: string }>("player-info", { uid, zone_id: zone });
      if (req !== verifyReq.current) return;
      if (r.manual) {
        setAutoMode(false);
        setPlayer(null);
        return;
      }
      if (r?.success && r.player_name) {
        setPlayer({ name: r.player_name, key: `${uid}|${zone}` });
      } else {
        setPlayer(null);
        setVerifyError(r?.message || "We couldn't verify this account. Please check your IDs.");
      }
    } catch {
      if (req === verifyReq.current) {
        setPlayer(null);
        setVerifyError("We couldn't verify this account right now. Please try again.");
      }
    } finally {
      if (req === verifyReq.current) setVerifying(false);
    }
  };

  // Automatically check the account shortly after the user stops typing
  useEffect(() => {
    setVerifyError(null);
    if (autoMode !== true) return;
    if (!/^\d{3,15}$/.test(formData.userId.trim()) || !/^\d{1,8}$/.test(formData.zoneId.trim())) {
      verifyReq.current++;
      setVerifying(false);
      return;
    }
    if (verifiedName) return;
    const t = setTimeout(() => { void verifyPlayer(); }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idKey, autoMode]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  };

  // Returning from the payment page
  useEffect(() => {
    const id = params.get("order");
    if (!id || !user) return;
    callUG<{ order?: UGOrder }>("status", { id })
      .then((r) => {
        if (r.order) {
          toast.success("Payment received! Your order is being processed.");
        }
      })
      .catch(() => undefined);
    params.delete("order");
    setParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const validate = () => {
    const e: typeof errors = {};
    if (!/^\d{3,15}$/.test(formData.userId.trim())) e.userId = "Player ID must be 3–15 digits";
    if (!/^\d{1,8}$/.test(formData.zoneId.trim())) e.zoneId = "Zone ID must be 1–8 digits";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast.error("Please log in to place an order");
      navigate("/login");
      return;
    }
    if (!validate()) return;
    if (autoMode === null) return;
    let verificationRequired = false;
    try {
      const mode = await callUG<{ auto_enabled: boolean }>("processing-mode");
      verificationRequired = mode.auto_enabled === true;
      setAutoMode(verificationRequired);
    } catch { setAutoMode(false); }
    if (verificationRequired && !verifiedName) {
      toast.error(verifying ? "Please wait, we're checking your account" : "Please verify your Mobile Legends account first");
      if (!verifying) void verifyPlayer();
      return;
    }
    if (!selectedPackage) {
      toast.error("Please select a package");
      return;
    }
    const newOrderId = await generateUniqueOrderId();
    setOrderId(newOrderId);
    void fetchNow();
    setReviewOpen(true);
  };

  const handleConfirmWalletPurchase = async (couponCode?: string, finalPrice?: number) => {
    if (!selectedPackage || placing || !user) return;
    setPlacing(true);

    try {
      const chargePrice = finalPrice ?? selectedPackage.price;
      const orderRes = await createOrder({
        order_number: orderId,
        product_category: "mobile_legends",
        product_name: "Mobile Legends",
        package_name: selectedPackage.name,
        quantity: selectedPackage.quantity,
        price: chargePrice,
        coupon_code: couponCode,
        product_details: {
          uid: formData.userId.trim(),
          zone_id: formData.zoneId.trim(),
          player_name: verifiedName || "",
          whatsapp: formData.whatsapp.trim(),
          purchase_quantity: 1,
          unit_price: selectedPackage.price,
          unit_quantity: selectedPackage.quantity,
          provider_product_id: selectedPackage.providerProductId || selectedPackage.id,
          payment_method: "Wallet Pay",
        },
      });

      await refreshProfile();
      setReviewOpen(false);
      setDelivery("sending");
      setDeliveryNote(null);
      setSuccessOrder(orderRes);
      toast.success(`Order ${orderRes.order_number} placed successfully!`);
      void sendToUG(orderRes.id);
    } catch (err: any) {
      console.error("Wallet order error:", err);
      await refreshProfile();
      toast.error(err?.message || "Failed to place order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  // Wallet Pay: hand the paid order to UG right away, then follow it until UG confirms.
  const sendToUG = async (id: string) => {
    const started = Date.now();
    for (let attempt = 0; ; attempt++) {
      let r: ProcessResult | null = null;
      try {
        r = await callUG<ProcessResult>("process-product-order", { id });
      } catch (e) {
        r = { success: false, status: "processing", error: e instanceof Error ? e.message : undefined };
      }
      const st = deliveryFromResult(r);
      setDelivery(st);
      setDeliveryNote(r?.error ?? null);
      if (st === "refunded") await refreshProfile();
      if (st !== "processing" || Date.now() - started > 3 * 60_000) return;
      await new Promise((res) => setTimeout(res, attempt < 3 ? 5000 : 15000));
    }
  };

  const isFormValid = formData.userId.trim() && formData.zoneId.trim() && autoMode !== null && (autoMode === false || verifiedName) && selectedPackage && !placing;

  return (
    <div className="min-h-screen bg-background pb-20">
      <MLProductHeader />

      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Top Product Hero Card */}
        <ProductHeroCard
          title="Mobile Legends: Bang Bang"
          badgeText="Instant Auto-Delivery"
          description="Instant MLBB Diamonds and Twilight Pass auto-delivery to your server via User ID and Zone ID."
          image={gameMl}
          rating="4.9"
          trustedCount="45K+ Players"
          deliveryTime="Instant UID credit (60s)"
          regionNotice="Official Moonton Top-Up"
          productKey="mobile-legends"
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            <section>
              <MLUserInputForm
                formData={formData}
                onChange={handleInputChange}
                errors={errors}
                playerName={verifiedName}
                verifying={verifying}
                verifyError={verifyError}
                onVerify={verifyPlayer}
                verificationEnabled={autoMode === true}
              />
            </section>

            <section>
              <MLPackageSelector
                selectedPackage={selectedPackage}
                onSelectPackage={(p) => {
                  setSelectedPackage(p);
                }}
              />
            </section>

            <section>
              <MLIssueAssistant />
            </section>

            <section>
              <GamePageDescription slug="mobile-legends" />
            </section>
          </div>

          {/* Right Column: Sticky Order Summary Card */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle="MOBILE LEGENDS BANG BANG"
              productImage={gameMl}
              selectedPackageName={selectedPackage?.name}
              accountId={formData.userId ? `${formData.userId} (${formData.zoneId || "?"})` : null}
              region="Nepal (Global)"
              packPrice={price}
              currency="रू"
              onPayNow={handleBuyNow}
              isReadyToPay={Boolean(isFormValid && selectedPackage !== null && !placing)}
              disabledReason={
                !formData.userId
                  ? "Enter User ID"
                  : !formData.zoneId
                  ? "Enter Zone ID"
                  : autoMode === null
                  ? "Loading..."
                  : autoMode === true && verifying
                  ? "Checking account..."
                  : autoMode === true && !verifiedName
                  ? "Verify account first"
                  : !selectedPackage
                  ? "Select Diamond Pack"
                  : undefined
              }
              isProcessing={placing}
            />
          </aside>
        </div>
      </main>

      {/* Standardized Review Dialog with Wallet Pay & QR Pay */}
      {selectedPackage && (
        <MLOrderReview
          isOpen={reviewOpen}
          onClose={() => setReviewOpen(false)}
          onConfirm={handleConfirmWalletPurchase}
          orderData={{
            orderId,
            package: selectedPackage,
            userId: formData.userId.trim(),
            zoneId: formData.zoneId.trim(),
            playerName: verifiedName || undefined,
            whatsapp: formData.whatsapp.trim(),
            email: user?.email || "",
          }}
          pendingOrder={{
            order_number: orderId,
            product_category: "mobile_legends",
            product_name: "Mobile Legends",
            package_name: selectedPackage.name,
            quantity: selectedPackage.quantity,
            price: selectedPackage.price,
            product_details: {
              uid: formData.userId.trim(),
              zone_id: formData.zoneId.trim(),
              player_name: verifiedName || "",
              whatsapp: formData.whatsapp.trim(),
              purchase_quantity: 1,
              unit_price: selectedPackage.price,
              unit_quantity: selectedPackage.quantity,
              provider_product_id: selectedPackage.providerProductId || selectedPackage.id,
              payment_method: "QR Pay",
            },
          }}
          isPlacingOrder={placing}
          totalPrice={selectedPackage.price}
          totalItems={selectedPackage.quantity}
        />
      )}

      {/* Success Dialog */}
      <Dialog open={!!successOrder} onOpenChange={(o) => !o && setSuccessOrder(null)}>
        <DialogContent>
          {successOrder && (
            <div className="text-center space-y-3">
              <div className="flex justify-center">
                <CheckCircle2 className="h-14 w-14 text-primary" />
              </div>
              <DialogTitle>{DELIVERY_COPY[delivery].title}</DialogTitle>
              <DialogDescription>
                {DELIVERY_COPY[delivery].body}
                {delivery === "refunded" && deliveryNote ? ` ${deliveryNote}` : ""}
              </DialogDescription>
              <div className="text-sm text-left space-y-1 bg-muted/50 rounded-lg p-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-mono font-bold text-primary">{successOrder.order_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Package</span>
                  <span>{successOrder.package_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Player ID</span>
                  <span>{formData.userId} ({formData.zoneId})</span>
                </div>
                {verifiedName && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Player Name</span>
                    <span>{verifiedName}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount Paid</span>
                  <span>Rs {successOrder.price.toLocaleString()} · Wallet Pay</span>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button className="flex-1" onClick={() => { setSuccessOrder(null); setSelectedPackage(null); }}>
                  Top up again
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => navigate("/dashboard")}>
                  View Orders
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MobileLegends;
