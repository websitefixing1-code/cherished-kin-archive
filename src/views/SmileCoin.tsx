import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "@/lib/router-compat";
import { SmileCoinProductHeader } from "@/components/smilecoin/SmileCoinProductHeader";
import { SmileCoinUserInputForm, SmileCoinFormData } from "@/components/smilecoin/SmileCoinUserInputForm";
import { SmileCoinPackageSelector } from "@/components/smilecoin/SmileCoinPackageSelector";
import { SmileCoinOrderReview } from "@/components/smilecoin/SmileCoinOrderReview";
import { SmileCoinSuccessModal } from "@/components/smilecoin/SmileCoinSuccessModal";
import { SmileCoinPackage } from "@/data/smileCoinPackages";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { createOrder, generateOrderNumber } from "@/lib/orderApi";
import { GamePageDescription } from "@/components/GamePageDescription";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";
import productSmile from "@/assets/product-smile.jpg";

const SmileCoin = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<SmileCoinFormData | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<SmileCoinPackage | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [orderId, setOrderId] = useState("");

  const handleFormDataChange = (data: SmileCoinFormData | null, isValid: boolean) => {
    setFormData(data);
    setIsFormValid(isValid && !!data?.email);
  };

  const generateShortOrderId = async (): Promise<string> => {
    return await generateOrderNumber();
  };

  const totalPrice = selectedPackage ? selectedPackage.price * purchaseQuantity : 0;
  const totalItems = selectedPackage ? selectedPackage.quantity * purchaseQuantity : 0;

  const handleReviewOrder = async () => {
    if (!user) {
      toast({
        title: "Please login",
        description: "You need to be logged in to make a purchase",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    if (!isFormValid || !selectedPackage) {
      toast({
        title: "Incomplete details",
        description: "Please enter your email and select a package",
        variant: "destructive",
      });
      return;
    }

    const shortId = await generateShortOrderId();
    setOrderId(shortId);
    setIsReviewOpen(true);
  };

  const handleConfirmPurchase = async (couponCode?: string, finalPrice?: number) => {
    if (!selectedPackage || !formData) return;

    try {
      const priceToCharge = finalPrice ?? totalPrice;

      if (!profile || profile.balance < priceToCharge) {
        toast({
          title: "Insufficient Balance",
          description: "Please add funds to your wallet to complete this purchase",
          variant: "destructive",
        });
        return;
      }

      await createOrder({
        order_number: orderId,
        product_category: 'smilecoin',
        product_name: 'Smile Coin',
        package_name: selectedPackage.name,
        quantity: totalItems,
        price: priceToCharge,
        coupon_code: couponCode,
        product_details: {
          email: formData.email,
          whatsapp: formData.whatsapp || "",
          purchase_quantity: purchaseQuantity,
          unit_price: selectedPackage.price,
          unit_quantity: selectedPackage.quantity
        }
      });

      setIsReviewOpen(false);
      setIsSuccessOpen(true);

      toast({
        title: "Order Placed Successfully!",
        description: `Your order ${orderId} has been completed`,
      });
    } catch (error: any) {
      toast({
        title: "Order Failed",
        description: error.message || "Failed to place order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleTopUpAgain = () => {
    setIsSuccessOpen(false);
    setFormData(null);
    setSelectedPackage(null);
    setPurchaseQuantity(1);
    setIsFormValid(false);
  };

  const canReviewOrder = isFormValid && selectedPackage;

  return (
    <div className="min-h-screen bg-background pb-20">
      <SmileCoinProductHeader />
      
      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Top Product Hero Card (Matching Reference Image) */}
        <ProductHeroCard
          title="Smile One Coin"
          badgeText="-10% on every pack"
          description="Instant direct Smile Coin top-up and vouchers for MLBB, Free Fire, and mobile games."
          image={productSmile}
          rating="4.9"
          trustedCount="20K+ Users"
          deliveryTime="Instant Email / ID credit"
          regionNotice="Official Smile Partner"
          productKey="smile-coin"
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            <section>
              <SmileCoinUserInputForm 
                onDataChange={handleFormDataChange}
                initialData={formData || undefined}
              />
            </section>

            <section>
              <SmileCoinPackageSelector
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
                  unitQuantity={selectedPackage.quantity}
                  itemLabel="Coins"
                />
              </section>
            )}

            <section>
              <GamePageDescription slug="smile-coin" />
            </section>
          </div>

          {/* Right Column: Sticky Order Summary Card */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle="SMILE COIN"
              productImage={productSmile}
              selectedPackageName={
                selectedPackage
                  ? `${selectedPackage.quantity * purchaseQuantity} Coins`
                  : null
              }
              accountId={formData?.email || null}
              region="Nepal / Global"
              packPrice={totalPrice}
              currency="रू"
              discountAmount={Math.round(totalPrice * 0.1)}
              onPayNow={handleReviewOrder}
              isReadyToPay={Boolean(canReviewOrder)}
              disabledReason={
                !formData?.email
                  ? "Enter Delivery Email"
                  : !selectedPackage
                  ? "Select Coin Pack"
                  : undefined
              }
            />
          </aside>
        </div>
      </main>

      {selectedPackage && formData && (
        <SmileCoinOrderReview
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          onConfirm={handleConfirmPurchase}
          selectedPackage={selectedPackage}
          formData={formData}
          orderId={orderId}
          purchaseQuantity={purchaseQuantity}
          totalPrice={totalPrice}
          totalItems={totalItems}
        />
      )}

      <SmileCoinSuccessModal
        isOpen={isSuccessOpen}
        onClose={() => setIsSuccessOpen(false)}
        orderId={orderId}
        onTopUpAgain={handleTopUpAgain}
      />
    </div>
  );
};

export default SmileCoin;
