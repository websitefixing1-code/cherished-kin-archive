import { useState } from "react";
import { ProductHeader } from "@/components/freefire/ProductHeader";
import { UserInputForm, UserFormData } from "@/components/freefire/UserInputForm";
import { PackageSelector } from "@/components/freefire/PackageSelector";
import { OrderReview } from "@/components/freefire/OrderReview";
import { SuccessModal } from "@/components/freefire/SuccessModal";
import { Package } from "@/data/freefirePackages";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "@/lib/router-compat";
import { createOrder, generateOrderNumber } from "@/lib/orderApi";
import { requestDeduplicator } from "@/lib/requestDeduplicator";
import { GamePageDescription } from "@/components/GamePageDescription";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";
import gameFreefire from "@/assets/product-freefire.jpg";

const FreefireDiamond = () => {
  const [formData, setFormData] = useState<UserFormData | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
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

  const handleFormDataChange = (data: UserFormData) => {
    setFormData(data);
    setIsFormValid(
      data.uid.length >= 6 &&
      /^\d+$/.test(data.uid) &&
      Boolean(data.playerName)
    );
  };

  const handlePackageSelect = (pkg: Package) => {
    setSelectedPackage(pkg);
    setPurchaseQuantity(1);
  };

  const generateShortOrderId = async () => {
    return await generateOrderNumber();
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
        description: "Please enter your Free Fire Player UID and wait for the player name to be verified",
        variant: "destructive",
      });
      return;
    }

    if (!selectedPackage) {
      toast({
        title: "No Package Selected",
        description: "Please select a diamond package to continue",
        variant: "destructive",
      });
      return;
    }

    const newOrderId = await generateShortOrderId();
    setOrderId(newOrderId);
    setIsReviewOpen(true);
  };

  const handleConfirmPurchase = async (couponCode?: string, finalPrice?: number) => {
    if (!selectedPackage || !formData || isPlacingOrder) return;

    setIsPlacingOrder(true);

    try {
      const deduplicationKey = `order_${orderId}_${user?.id}`;

      const createdOrder = await requestDeduplicator.dedupe(
        deduplicationKey,
        async () => {
          return await createOrder({
            order_number: orderId,
            product_category: 'freefire',
            product_name: 'Free Fire Diamond',
            package_name: selectedPackage.name,
            quantity: totalItems,
            price: finalPrice ?? totalPrice,
            coupon_code: couponCode,
            product_details: {
              uid: formData.uid,
              username: formData.username || "",
              player_name: formData.playerName || "",
              region: formData.region || "",
              whatsapp: formData.whatsapp || "",
              purchase_quantity: purchaseQuantity,
              unit_price: selectedPackage.price,
              unit_quantity: selectedPackage.quantity,
            }
          });
        }
      );

      await refreshProfile();
      setOrderId(createdOrder.order_number);

      setIsReviewOpen(false);
      setIsSuccessOpen(true);

      toast({
        title: "Paid – waiting for delivery",
        description: `Your order ${createdOrder.order_number} is waiting for our delivery team`,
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
      <ProductHeader />

      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Top Product Hero Card (Matching Reference Image) */}
        <ProductHeroCard
          title="Free Fire Diamond"
          badgeText="Instant UID Top-Up"
          description="Official instant UID top-up. Delivered directly to your Free Fire account in 60 seconds."
          image={gameFreefire}
          rating="4.9"
          trustedCount="50K+ Players"
          deliveryTime="Instant UID credit (60s)"
          regionNotice="Official Nepal top-up"
          productKey="free-fire"
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: User Input Section */}
            <section>
              <UserInputForm
                onDataChange={handleFormDataChange}
                initialData={formData || undefined}
              />
            </section>

            {/* Step 2: Package Selection Section */}
            <section>
              <PackageSelector
                selectedPackage={selectedPackage}
                onSelectPackage={handlePackageSelect}
              />
            </section>

            {/* Step 3 (Optional): Quantity Selector */}
            {selectedPackage && selectedPackage.type === 'topup' && (
              <section className="rounded-2xl bg-[#090f1d] border border-white/10 p-4 sm:p-5 shadow-lg">
                <QuantitySelector
                  value={purchaseQuantity}
                  onChange={setPurchaseQuantity}
                  min={1}
                  max={10}
                  unitPrice={selectedPackage.price}
                  unitQuantity={selectedPackage.quantity}
                  itemLabel="Diamonds"
                />
              </section>
            )}

            {/* Game Description & FAQs */}
            <section>
              <GamePageDescription slug="freefire" />
            </section>
          </div>

          {/* Right Column: Sticky Order Summary Card (Matching Reference Image) */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle="FREE FIRE DIAMONDS"
              productImage={gameFreefire}
              selectedPackageName={
                selectedPackage
                  ? selectedPackage.type === 'topup'
                    ? `${selectedPackage.quantity * purchaseQuantity} Diamonds`
                    : selectedPackage.name
                  : null
              }
              accountId={formData?.uid}
              region="Nepal (Global)"
              packPrice={totalPrice}
              currency="रू"
              onPayNow={handleReviewOrder}
              isReadyToPay={canReviewOrder}
              disabledReason={
                !isFormValid
                  ? "Verify Player UID"
                  : !selectedPackage
                  ? "Select Diamond Pack"
                  : undefined
              }
              isProcessing={isPlacingOrder}
            />
          </aside>
        </div>
      </main>

      {/* Order Review Dialog */}
      {selectedPackage && formData && (
        <OrderReview
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          onConfirm={handleConfirmPurchase}
          pendingOrder={{
            order_number: orderId,
            product_category: 'freefire',
            product_name: 'Free Fire Diamond',
            package_name: selectedPackage.name,
            quantity: totalItems,
            price: totalPrice,
            product_details: {
              uid: formData.uid,
              username: formData.username || "",
              player_name: formData.playerName || "",
              region: formData.region || "",
              whatsapp: formData.whatsapp || "",
              purchase_quantity: purchaseQuantity,
              unit_price: selectedPackage.price,
              unit_quantity: selectedPackage.quantity,
              payment_method: "QR Pay",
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
      <SuccessModal
        isOpen={isSuccessOpen}
        onClose={() => setIsSuccessOpen(false)}
        orderId={orderId}
        onTopUpAgain={handleTopUpAgain}
      />
    </div>
  );
};

export default FreefireDiamond;
