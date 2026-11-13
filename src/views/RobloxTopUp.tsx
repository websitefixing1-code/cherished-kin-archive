import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { RobloxProductHeader } from "@/components/roblox/RobloxProductHeader";
import { RobloxUserInputForm } from "@/components/roblox/RobloxUserInputForm";
import { RobloxPackageSelector } from "@/components/roblox/RobloxPackageSelector";
import { RobloxOrderReview } from "@/components/roblox/RobloxOrderReview";
import { RobloxSuccessModal } from "@/components/roblox/RobloxSuccessModal";
import { type RobloxPackage } from "@/data/robloxPackages";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { createOrder, generateOrderNumber } from "@/lib/orderApi";
import { toast } from "sonner";
import { useNavigate } from "@/lib/router-compat";
import { GamePageDescription } from "@/components/GamePageDescription";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";
import gameRoblox from "@/assets/roblox-new.jpg";

const RobloxTopUp = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    whatsapp: "",
  });
  
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [selectedPackage, setSelectedPackage] = useState<RobloxPackage | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState("");

  const totalPrice = selectedPackage ? selectedPackage.price * purchaseQuantity : 0;
  const totalItems = selectedPackage ? selectedPackage.quantity * purchaseQuantity : 0;

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handlePackageSelect = (pkg: RobloxPackage) => {
    setSelectedPackage(pkg);
    setPurchaseQuantity(1);
  };

  const validateForm = (): boolean => {
    const newErrors: { username?: string; password?: string } = {};
    
    if (!formData.username || formData.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }
    
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast.error("Please login to purchase Robux");
      navigate("/login");
      return;
    }

    if (!validateForm()) {
      toast.error("Please check your account details");
      return;
    }

    if (!selectedPackage) {
      toast.error("Please select a Robux package");
      return;
    }

    const orderNumber = await generateOrderNumber();
    setCurrentOrderId(orderNumber);
    setShowReviewModal(true);
  };

  const handleConfirmOrder = async (couponCode?: string, finalPrice?: number) => {
    if (!user || !selectedPackage) return;

    const priceToCharge = finalPrice ?? totalPrice;

    setIsSubmitting(true);
    try {
      await createOrder({
        order_number: currentOrderId,
        product_category: 'roblox',
        product_name: 'Roblox Robux',
        package_name: selectedPackage.name,
        quantity: totalItems,
        price: priceToCharge,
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

      await refreshProfile();

      setShowReviewModal(false);
      setShowSuccessModal(true);
      toast.success("Order placed successfully!");
    } catch (error: any) {
      console.error('Error placing order:', error);
      await refreshProfile();
      toast.error(error.message || "Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTopUpAgain = () => {
    setSelectedPackage(null);
    setFormData({
      username: "",
      password: "",
      whatsapp: "",
    });
    setErrors({});
    setShowSuccessModal(false);
    setPurchaseQuantity(1);
  };

  const isFormValid = formData.username.length >= 3 && formData.password.length >= 6;
  const canReview = isFormValid && selectedPackage !== null && !isSubmitting;

  return (
    <div className="min-h-screen bg-background pb-20">
      <RobloxProductHeader />
      
      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Top Product Hero Card (Matching Reference Image) */}
        <ProductHeroCard
          title="Roblox Robux"
          badgeText="Instant Robux Top-Up"
          description="Instant direct Robux top-up for your Roblox avatar, passes, and games."
          image={gameRoblox}
          rating="4.8"
          trustedCount="30K+ Gamers"
          deliveryTime="Instant Robux Credit"
          regionNotice="Global • All Regions"
          productKey="roblox"
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            <section>
              <RobloxUserInputForm
                formData={formData}
                onChange={handleInputChange}
                errors={errors}
              />
            </section>
            
            <section>
              <RobloxPackageSelector
                selectedPackage={selectedPackage}
                onSelectPackage={handlePackageSelect}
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
                  itemLabel="Robux"
                />
              </section>
            )}

            <section>
              <GamePageDescription slug="roblox" />
            </section>
          </div>

          {/* Right Column: Sticky Order Summary Card */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle="ROBLOX ROBUX"
              productImage={gameRoblox}
              selectedPackageName={
                selectedPackage
                  ? `${selectedPackage.quantity * purchaseQuantity} Robux`
                  : null
              }
              accountId={formData.username || null}
              region="Global"
              packPrice={totalPrice}
              currency="रू"
              onPayNow={handleBuyNow}
              isReadyToPay={canReview}
              disabledReason={
                !formData.username
                  ? "Enter Roblox Username"
                  : !formData.password
                  ? "Enter Password"
                  : !selectedPackage
                  ? "Select Robux Pack"
                  : undefined
              }
              isProcessing={isSubmitting}
            />
          </aside>
        </div>
      </main>

      {user && profile && selectedPackage && (
        <RobloxOrderReview
          isOpen={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          onConfirm={handleConfirmOrder}
          pendingOrder={{
            order_number: currentOrderId,
            product_category: 'roblox',
            product_name: 'Roblox Robux',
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
          orderData={{
            orderId: currentOrderId,
            package: selectedPackage,
            username: formData.username,
            password: formData.password,
            whatsapp: formData.whatsapp,
            email: user.email || "",
            currentBalance: profile.balance ?? 0,
          }}
          isSubmitting={isSubmitting}
          purchaseQuantity={purchaseQuantity}
          totalPrice={totalPrice}
          totalItems={totalItems}
        />
      )}

      <RobloxSuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        orderId={currentOrderId}
        onTopUpAgain={handleTopUpAgain}
      />
    </div>
  );
};

export default RobloxTopUp;
