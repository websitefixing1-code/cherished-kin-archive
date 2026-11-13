import { useState } from "react";
import { ChatGPTProductHeader } from "@/components/chatgpt/ChatGPTProductHeader";
import { ChatGPTUserInputForm, ChatGPTFormData } from "@/components/chatgpt/ChatGPTUserInputForm";
import { ChatGPTPackageSelector } from "@/components/chatgpt/ChatGPTPackageSelector";
import { ChatGPTOrderReview } from "@/components/chatgpt/ChatGPTOrderReview";
import { ChatGPTSuccessModal } from "@/components/chatgpt/ChatGPTSuccessModal";
import { ChatGPTPackage } from "@/data/chatgptPackages";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { toast } from "sonner";
import { createOrder, generateOrderNumber } from "@/lib/orderApi";
import { GamePageDescription } from "@/components/GamePageDescription";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";
import productChatgpt from "@/assets/product-chatgpt.jpg";

const ChatGPT = () => {
  const [formData, setFormData] = useState<ChatGPTFormData | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<ChatGPTPackage | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [showOrderReview, setShowOrderReview] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderId, setOrderId] = useState("");

  const handleFormDataChange = (data: ChatGPTFormData | null, isValid: boolean) => {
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
        product_category: 'chatgpt',
        product_name: 'ChatGPT Plus',
        package_name: selectedPackage.name,
        quantity: purchaseQuantity,
        price: finalPrice ?? totalPrice,
        coupon_code: couponCode,
        product_details: {
          email: formData.email,
          password: formData.password,
          purchase_quantity: purchaseQuantity,
          unit_price: selectedPackage.price,
        }
      });

      setShowOrderReview(false);
      setShowSuccessModal(true);
      toast.success("ChatGPT subscription order placed successfully!");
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
      <ChatGPTProductHeader />
      
      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Top Product Hero Card (Matching Reference Image) */}
        <ProductHeroCard
          title="ChatGPT Plus & Team"
          badgeText="-10% on every pack"
          description="Access GPT-4o, DALL·E image generation, advanced data analysis, and priority access."
          image={productChatgpt}
          rating="4.9"
          trustedCount="15K+ Subscriptions"
          deliveryTime="Instant Account Activation"
          regionNotice="Global • OpenAI Verified"
          productKey="chatgpt"
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            <section>
              <ChatGPTUserInputForm onDataChange={handleFormDataChange} initialData={formData || undefined} />
            </section>

            <section>
              <ChatGPTPackageSelector 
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
              <GamePageDescription slug="chatgpt" />
            </section>
          </div>

          {/* Right Column: Sticky Order Summary Card */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle="CHATGPT PLUS"
              productImage={productChatgpt}
              selectedPackageName={selectedPackage?.name || null}
              accountId={formData?.email || null}
              region="Global"
              packPrice={totalPrice}
              currency="रू"
              discountAmount={Math.round(totalPrice * 0.1)}
              onPayNow={handleBuyNow}
              isReadyToPay={isFormComplete}
              disabledReason={
                !formData?.email
                  ? "Enter OpenAI Email"
                  : !formData?.password
                  ? "Enter Account Password"
                  : !selectedPackage
                  ? "Select Plan"
                  : undefined
              }
            />
          </aside>
        </div>
      </main>

      {selectedPackage && formData && (
        <ChatGPTOrderReview
          isOpen={showOrderReview}
          onClose={() => setShowOrderReview(false)}
          onConfirm={handleConfirmPurchase}
          pendingOrder={{
            order_number: orderId,
            product_category: 'chatgpt',
            product_name: 'ChatGPT Plus',
            package_name: selectedPackage.name,
            quantity: purchaseQuantity,
            price: totalPrice,
            product_details: {
              email: formData.email,
              password: formData.password,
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

      <ChatGPTSuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        orderId={orderId}
        onSubscribeAgain={handleSubscribeAgain}
      />
    </div>
  );
};

export default ChatGPT;
