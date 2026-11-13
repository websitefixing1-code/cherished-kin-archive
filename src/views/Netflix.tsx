import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { NetflixProductHeader } from "@/components/netflix/NetflixProductHeader";
import { NetflixUserInputForm, NetflixFormData } from "@/components/netflix/NetflixUserInputForm";
import { NetflixPackageSelector } from "@/components/netflix/NetflixPackageSelector";
import { NetflixOrderReview } from "@/components/netflix/NetflixOrderReview";
import { NetflixSuccessModal } from "@/components/netflix/NetflixSuccessModal";
import { NetflixPackage } from "@/data/netflixPackages";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { createOrder, generateOrderNumber } from "@/lib/orderApi";
import { GamePageDescription } from "@/components/GamePageDescription";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";
import productNetflix from "@/assets/product-netflix.jpg";

const Netflix = () => {
  const [formData, setFormData] = useState<NetflixFormData | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<NetflixPackage | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [showOrderReview, setShowOrderReview] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [voucherCode, setVoucherCode] = useState<string | null>(null);
  const { profile } = useAuth();

  const handleFormDataChange = (data: NetflixFormData | null, isValid: boolean) => {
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
    if (!selectedPackage || !formData || !profile) return;

    try {
      const order = await createOrder({
        order_number: orderId,
        product_category: 'netflix',
        product_name: 'Netflix Subscription',
        package_name: selectedPackage.name,
        quantity: purchaseQuantity,
        price: finalPrice ?? totalPrice,
        coupon_code: couponCode,
        product_details: {
          email: formData.email,
          whatsapp: formData.whatsapp || "",
          purchase_quantity: purchaseQuantity,
          unit_price: selectedPackage.price,
        }
      });

      const { data: voucher, error: voucherError } = await (supabase as any)
        .from('vouchers')
        .select('*')
        .eq('product_type', 'netflix')
        .eq('package_id', selectedPackage.id)
        .eq('status', 'available')
        .limit(1)
        .single();

      if (voucher && !voucherError) {
        setVoucherCode(voucher.code);
        await (supabase as any)
          .from('vouchers')
          .update({
            status: 'used',
            used_by: profile.id,
            used_at: new Date().toISOString(),
            order_id: order.id
          })
          .eq('id', voucher.id);
      }

      setShowOrderReview(false);
      setShowSuccessModal(true);
      toast.success("Subscription order placed successfully!");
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
    setVoucherCode(null);
  };

  const isFormComplete = isFormValid && selectedPackage !== null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <NetflixProductHeader />
      
      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Top Product Hero Card (Matching Reference Image) */}
        <ProductHeroCard
          title="Netflix Premium (Ultra HD 4K)"
          badgeText="-10% on every pack"
          description="Official Netflix private profiles & accounts. Instant activation on your phone, TV, or PC."
          image={productNetflix}
          rating="4.9"
          trustedCount="35K+ Subscriptions"
          deliveryTime="Instant Activation (60s)"
          regionNotice="Nepal & Global Ultra HD"
          productKey="netflix"
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            <section>
              <NetflixUserInputForm onDataChange={handleFormDataChange} initialData={formData || undefined} />
            </section>

            <section>
              <NetflixPackageSelector 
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
              <GamePageDescription slug="netflix" />
            </section>
          </div>

          {/* Right Column: Sticky Order Summary Card */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle="NETFLIX 4K PREMIUM"
              productImage={productNetflix}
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
                  ? "Enter Delivery Email"
                  : !selectedPackage
                  ? "Select Plan"
                  : undefined
              }
            />
          </aside>
        </div>
      </main>

      {selectedPackage && formData && (
        <NetflixOrderReview
          isOpen={showOrderReview}
          onClose={() => setShowOrderReview(false)}
          onConfirm={handleConfirmPurchase}
          pendingOrder={{
            order_number: orderId,
            product_category: 'netflix',
            product_name: 'Netflix Subscription',
            package_name: selectedPackage.name,
            quantity: purchaseQuantity,
            price: totalPrice,
            product_details: {
              email: formData.email,
              whatsapp: formData.whatsapp || "",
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

      <NetflixSuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        orderId={orderId}
        onSubscribeAgain={handleSubscribeAgain}
        voucherCode={voucherCode}
      />
    </div>
  );
};

export default Netflix;
