import { useState } from "react";
import { PubgProductHeader } from "@/components/pubg/PubgProductHeader";
import { PubgUserInputForm, PubgFormData } from "@/components/pubg/PubgUserInputForm";
import { PubgPackageSelector } from "@/components/pubg/PubgPackageSelector";
import { PubgOrderReview } from "@/components/pubg/PubgOrderReview";
import { PubgSuccessModal } from "@/components/pubg/PubgSuccessModal";
import { PubgPackage } from "@/data/pubgPackages";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "@/lib/router-compat";
import { createOrder, generateOrderNumber } from "@/lib/orderApi";
import { requestDeduplicator } from "@/lib/requestDeduplicator";
import { GamePageDescription } from "@/components/GamePageDescription";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";
import pubgLogo from "@/assets/game-pubg.jpg";

const PubgMobile = () => {
  const [formData, setFormData] = useState<PubgFormData | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<PubgPackage | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [isFormValid, setIsFormValid] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const totalPrice = selectedPackage ? selectedPackage.price * purchaseQuantity : 0;
  const totalItems = selectedPackage ? selectedPackage.quantity * purchaseQuantity : 0;

  const handleFormDataChange = (data: PubgFormData) => {
    setFormData(data);
    setIsFormValid(
      data.pubgId.length >= 6 && 
      (data.username.length === 0 || data.username.length >= 3)
    );
  };

  const handlePackageSelect = (pkg: PubgPackage) => {
    setSelectedPackage(pkg);
    setPurchaseQuantity(1);
  };

  const handleReviewOrder = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to place an order",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    if (!isFormValid) {
      toast({
        title: "Incomplete Details",
        description: "Please provide valid account details",
        variant: "destructive",
      });
      return;
    }

    if (!selectedPackage) {
      toast({
        title: "No Package Selected",
        description: "Please select a UC package to continue",
        variant: "destructive",
      });
      return;
    }

    const newOrderId = await generateOrderNumber();
    setOrderId(newOrderId);
    setIsReviewOpen(true);
  };

  const handleConfirmPurchase = async (couponCode?: string, finalPrice?: number) => {
    if (!selectedPackage || !formData || isPlacingOrder) return;

    setIsPlacingOrder(true);

    try {
      const deduplicationKey = `order_${orderId}_${user?.id}`;

      await requestDeduplicator.dedupe(
        deduplicationKey,
        async () => {
          return await createOrder({
            order_number: orderId,
            product_category: 'pubg',
            product_name: 'PUBG Mobile UC',
            package_name: selectedPackage.name,
            quantity: totalItems,
            price: finalPrice ?? totalPrice,
            coupon_code: couponCode,
            product_details: {
              pubgId: formData.pubgId,
              username: formData.username,
              whatsapp: formData.whatsapp || "",
              purchase_quantity: purchaseQuantity,
              unit_price: selectedPackage.price,
              unit_quantity: selectedPackage.quantity,
            }
          });
        }
      );

      await refreshProfile();

      setIsReviewOpen(false);
      setIsSuccessOpen(true);

      toast({
        title: "Order Placed Successfully!",
        description: `Your order ${orderId} is pending confirmation`,
        className: "bg-dashboard-green/20 border-dashboard-green-bright",
      });
    } catch (error: any) {
      console.error('Error creating order:', error);
      await refreshProfile();

      toast({
        title: "Order Failed",
        description: error.message || "Failed to place order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleTopUpAgain = () => {
    setSelectedPackage(null);
    setFormData(null);
    setIsFormValid(false);
    setIsSuccessOpen(false);
    setPurchaseQuantity(1);
  };

  const canReviewOrder = isFormValid && selectedPackage !== null && !isPlacingOrder;

  return (
    <div className="min-h-screen bg-background pb-20">
      <PubgProductHeader />

      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Top Product Hero Card (Matching Reference Image) */}
        <ProductHeroCard
          title="PUBG Mobile Global"
          badgeText="Instant UC Top-Up"
          description="Official all region top-up. Delivered straight to your account."
          image={pubgLogo}
          rating="4.8"
          trustedCount="Trusted by thousands"
          deliveryTime="Instant delivery (60s)"
          regionNotice="Official Nepal top-up"
          productKey="pubg"
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: Account Details */}
            <section>
              <PubgUserInputForm
                onDataChange={handleFormDataChange}
                initialData={formData || undefined}
              />
            </section>

            {/* Step 2: Choose your pack */}
            <section>
              <PubgPackageSelector
                selectedPackage={selectedPackage}
                onSelectPackage={handlePackageSelect}
              />
            </section>

            {/* Step 3 (Optional): Quantity Selector */}
            {selectedPackage && (
              <section className="rounded-2xl bg-[#090f1d] border border-white/10 p-4 sm:p-5 shadow-lg">
                <QuantitySelector
                  value={purchaseQuantity}
                  onChange={setPurchaseQuantity}
                  min={1}
                  max={10}
                  unitPrice={selectedPackage.price}
                  unitQuantity={selectedPackage.quantity}
                  itemLabel="UC"
                />
              </section>
            )}

            {/* Game Description & FAQs */}
            <section>
              <GamePageDescription slug="pubg-mobile" />
            </section>
          </div>

          {/* Right Column: Sticky Order Summary Card (Matching Reference Image) */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle="PUBG MOBILE GLOBAL"
              productImage={pubgLogo}
              selectedPackageName={
                selectedPackage
                  ? `${selectedPackage.quantity * purchaseQuantity} UC`
                  : null
              }
              accountId={formData?.pubgId}
              region="Nepal (Global)"
              packPrice={totalPrice}
              currency="रू"
              onPayNow={handleReviewOrder}
              isReadyToPay={canReviewOrder}
              disabledReason={
                !isFormValid
                  ? "Enter Player ID"
                  : !selectedPackage
                  ? "Select a Pack"
                  : undefined
              }
              isProcessing={isPlacingOrder}
            />
          </aside>
        </div>
      </main>

      {/* Review Dialog */}
      {selectedPackage && formData && (
        <PubgOrderReview
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          onConfirm={handleConfirmPurchase}
          pendingOrder={{
            order_number: orderId,
            product_category: 'pubg',
            product_name: 'PUBG Mobile UC',
            package_name: selectedPackage.name,
            quantity: totalItems,
            price: totalPrice,
            product_details: {
              pubgId: formData.pubgId,
              username: formData.username,
              whatsapp: formData.whatsapp || "",
              purchase_quantity: purchaseQuantity,
              unit_price: selectedPackage.price,
              unit_quantity: selectedPackage.quantity,
            },
          }}
          selectedPackage={selectedPackage}
          formData={formData}
          orderId={orderId}
          isPlacingOrder={isPlacingOrder}
          purchaseQuantity={purchaseQuantity}
          totalPrice={totalPrice}
          totalItems={totalItems}
        />
      )}

      {/* Success Modal */}
      <PubgSuccessModal
        isOpen={isSuccessOpen}
        onClose={() => setIsSuccessOpen(false)}
        orderId={orderId}
        onTopUpAgain={handleTopUpAgain}
      />
    </div>
  );
};

export default PubgMobile;
