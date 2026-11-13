import { useState } from "react";
import { YouTubeProductHeader } from "@/components/youtube/YouTubeProductHeader";
import { YouTubeUserInputForm, YouTubeFormData } from "@/components/youtube/YouTubeUserInputForm";
import { YouTubePackageSelector } from "@/components/youtube/YouTubePackageSelector";
import { YouTubeOrderReview } from "@/components/youtube/YouTubeOrderReview";
import { YouTubeSuccessModal } from "@/components/youtube/YouTubeSuccessModal";
import { YouTubePackage } from "@/data/youtubePackages";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { toast } from "sonner";
import { createOrder, generateOrderNumber } from "@/lib/orderApi";
import { GamePageDescription } from "@/components/GamePageDescription";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";
import productYoutube from "@/assets/product-youtube.jpg";

const YouTube = () => {
  const [formData, setFormData] = useState<YouTubeFormData | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<YouTubePackage | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [showOrderReview, setShowOrderReview] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderId, setOrderId] = useState("");

  const handleFormDataChange = (data: YouTubeFormData | null, isValid: boolean) => {
    setFormData(data);
    setIsFormValid(isValid);
  };

  const generateOrderId = async () => {
    return await generateOrderNumber();
  };

  const totalPrice = selectedPackage ? selectedPackage.price * purchaseQuantity : 0;

  const handleBuyNow = async () => {
    if (!formData || !selectedPackage) {
      toast.error("Please complete all required fields");
      return;
    }
    const newOrderId = await generateOrderId();
    setOrderId(newOrderId);
    setShowOrderReview(true);
  };

  const handleConfirmPurchase = async (couponCode?: string, finalPrice?: number) => {
    if (!selectedPackage || !formData) return;

    try {
      await createOrder({
        order_number: orderId,
        product_category: 'youtube',
        product_name: 'YouTube Premium',
        package_name: selectedPackage.name,
        quantity: purchaseQuantity,
        price: finalPrice ?? totalPrice,
        coupon_code: couponCode,
        product_details: {
          email: formData.email,
          purchase_quantity: purchaseQuantity,
          unit_price: selectedPackage.price,
        }
      });

      setShowOrderReview(false);
      setShowSuccessModal(true);
      toast.success("YouTube Premium order placed successfully!");
    } catch (error: any) {
      console.error('Error placing order:', error);
      toast.error(error.message || "Failed to process order. Please try again.");
    }
  };

  const handleSubscribeAgain = () => {
    setShowSuccessModal(false);
    setSelectedPackage(null);
    setFormData(null);
    setIsFormValid(false);
    setPurchaseQuantity(1);
  };

  const isFormComplete = isFormValid && selectedPackage !== null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <YouTubeProductHeader />
      
      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Top Product Hero Card (Matching Reference Image) */}
        <ProductHeroCard
          title="YouTube Premium"
          badgeText="-10% on every pack"
          description="Ad-free YouTube, background play, and YouTube Music Premium on your personal Google account."
          image={productYoutube}
          rating="4.9"
          trustedCount="40K+ Members"
          deliveryTime="Instant Account Activation"
          regionNotice="Global • All Devices"
          productKey="youtube"
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            <section>
              <YouTubeUserInputForm onDataChange={handleFormDataChange} initialData={formData || undefined} />
            </section>

            <section>
              <YouTubePackageSelector 
                selectedPackage={selectedPackage} 
                onSelectPackage={setSelectedPackage} 
              />
            </section>
            
            {selectedPackage && (
              <section className="rounded-2xl bg-[#090f1d] border border-white/10 p-4 sm:p-5 shadow-lg">
                <QuantitySelector
                  value={purchaseQuantity}
                  onChange={setPurchaseQuantity}
                  min={1}
                  max={10}
                  unitPrice={selectedPackage.price}
                  itemLabel="Months"
                />
              </section>
            )}

            <section>
              <GamePageDescription slug="youtube" />
            </section>
          </div>

          {/* Right Column: Sticky Order Summary Card */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle="YOUTUBE PREMIUM"
              productImage={productYoutube}
              selectedPackageName={selectedPackage?.name || null}
              accountId={formData?.email || null}
              region="Nepal / Global"
              packPrice={totalPrice}
              currency="रू"
              discountAmount={Math.round(totalPrice * 0.1)}
              onPayNow={handleBuyNow}
              isReadyToPay={isFormComplete}
              disabledReason={
                !formData?.email
                  ? "Enter Google Email"
                  : !selectedPackage
                  ? "Select Premium Plan"
                  : undefined
              }
            />
          </aside>
        </div>
      </main>

      {selectedPackage && formData && (
        <YouTubeOrderReview
          isOpen={showOrderReview}
          onClose={() => setShowOrderReview(false)}
          onConfirm={handleConfirmPurchase}
          pendingOrder={{
            order_number: orderId,
            product_category: 'youtube',
            product_name: 'YouTube Premium',
            package_name: selectedPackage.name,
            quantity: purchaseQuantity,
            price: totalPrice,
            product_details: {
              email: formData.email,
              purchase_quantity: purchaseQuantity,
              unit_price: selectedPackage.price,
            },
          }}
          selectedPackage={selectedPackage}
          formData={formData}
          orderId={orderId}
          purchaseQuantity={purchaseQuantity}
          totalPrice={totalPrice}
        />
      )}

      <YouTubeSuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        orderId={orderId}
        onSubscribeAgain={handleSubscribeAgain}
      />
    </div>
  );
};

export default YouTube;
