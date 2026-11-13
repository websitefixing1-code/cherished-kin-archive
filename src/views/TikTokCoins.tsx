import { useState } from "react";
import { TikTokProductHeader } from "@/components/tiktok/TikTokProductHeader";
import { TikTokUserInputForm, TikTokFormData } from "@/components/tiktok/TikTokUserInputForm";
import { TikTokPackageSelector } from "@/components/tiktok/TikTokPackageSelector";
import { TikTokOrderReview } from "@/components/tiktok/TikTokOrderReview";
import { TikTokSuccessModal } from "@/components/tiktok/TikTokSuccessModal";
import { TikTokPackage } from "@/data/tiktokPackages";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "@/lib/router-compat";
import { createOrder, generateOrderNumber } from "@/lib/orderApi";
import { requestDeduplicator } from "@/lib/requestDeduplicator";
import { GamePageDescription } from "@/components/GamePageDescription";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";
import tiktokLogo from "@/assets/tiktok-logo.png";

const TikTokCoins = () => {
  const [formData, setFormData] = useState<TikTokFormData | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<TikTokPackage | null>(null);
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

  const handleFormDataChange = (data: TikTokFormData) => {
    setFormData(data);
    setIsFormValid(
      data.username.length >= 3 && 
      data.password.length >= 6
    );
  };

  const handlePackageSelect = (pkg: TikTokPackage) => {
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
        description: "Please provide valid TikTok credentials",
        variant: "destructive",
      });
      return;
    }

    if (!selectedPackage) {
      toast({
        title: "No Package Selected",
        description: "Please select a coin package to continue",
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
            product_category: 'tiktok',
            product_name: 'TikTok Coins',
            package_name: selectedPackage.name,
            quantity: totalItems,
            price: finalPrice ?? totalPrice,
            coupon_code: couponCode,
            product_details: {
              username: formData.username,
              password: formData.password,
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
        description: `Your order ${orderId} is being processed`,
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

  const canReview = isFormValid && selectedPackage !== null && !isPlacingOrder;

  return (
    <div className="min-h-screen bg-background pb-20">
      <TikTokProductHeader />
      
      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Top Product Hero Card (Matching Reference Image) */}
        <ProductHeroCard
          title="TikTok Coins Top-Up"
          badgeText="Instant Coins Top-Up"
          description="Instant TikTok Live coins deposit for gifts, creators, and stream support."
          image={tiktokLogo}
          rating="4.9"
          trustedCount="28K+ Gamers"
          deliveryTime="Instant Coin Credit"
          regionNotice="Global • All Accounts"
          productKey="tiktok"
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            <section>
              <TikTokUserInputForm onDataChange={handleFormDataChange} initialData={formData || undefined} />
            </section>
            
            <section>
              <TikTokPackageSelector selectedPackage={selectedPackage} onSelectPackage={handlePackageSelect} />
            </section>

            {selectedPackage && (
              <section className="rounded-2xl bg-[#090f1d] border border-white/10 p-4 sm:p-5 shadow-lg">
                <QuantitySelector
                  value={purchaseQuantity}
                  onChange={setPurchaseQuantity}
                  min={1}
                  max={10}
                  unitPrice={selectedPackage.price}
                  unitQuantity={selectedPackage.quantity}
                  itemLabel="Coins"
                />
              </section>
            )}

            <section>
              <GamePageDescription slug="tiktok" />
            </section>
          </div>

          {/* Right Column: Sticky Order Summary Card */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle="TIKTOK COINS"
              productImage={tiktokLogo}
              selectedPackageName={
                selectedPackage
                  ? `${selectedPackage.quantity * purchaseQuantity} Coins`
                  : null
              }
              accountId={formData?.username || null}
              region="Nepal / Global"
              packPrice={totalPrice}
              currency="रू"
              onPayNow={handleReviewOrder}
              isReadyToPay={canReview}
              disabledReason={
                !formData?.username
                  ? "Enter TikTok Username"
                  : !formData?.password
                  ? "Enter Account Password"
                  : !selectedPackage
                  ? "Select Coin Pack"
                  : undefined
              }
              isProcessing={isPlacingOrder}
            />
          </aside>
        </div>
      </main>

      {selectedPackage && formData && (
        <TikTokOrderReview
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          onConfirm={handleConfirmPurchase}
          pendingOrder={{
            order_number: orderId,
            product_category: 'tiktok',
            product_name: 'TikTok Coins',
            package_name: selectedPackage.name,
            quantity: totalItems,
            price: totalPrice,
            product_details: {
              username: formData.username,
              password: formData.password,
              whatsapp: formData.whatsapp || "",
              purchase_quantity: purchaseQuantity,
              unit_price: selectedPackage.price,
              unit_quantity: selectedPackage.quantity,
            },
          }}
          selectedPackage={selectedPackage}
          formData={formData}
          orderId={orderId}
          purchaseQuantity={purchaseQuantity}
          totalPrice={totalPrice}
          totalItems={totalItems}
        />
      )}

      <TikTokSuccessModal
        isOpen={isSuccessOpen}
        onClose={() => setIsSuccessOpen(false)}
        orderId={orderId}
        onTopUpAgain={handleTopUpAgain}
      />
    </div>
  );
};

export default TikTokCoins;
