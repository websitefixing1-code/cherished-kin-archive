import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "@/lib/router-compat";
import { UnipinProductHeader } from "@/components/unipin/UnipinProductHeader";
import { UnipinUserInputForm, UnipinFormData } from "@/components/unipin/UnipinUserInputForm";
import { UnipinPackageSelector } from "@/components/unipin/UnipinPackageSelector";
import { UnipinOrderReview } from "@/components/unipin/UnipinOrderReview";
import { UnipinSuccessModal } from "@/components/unipin/UnipinSuccessModal";
import { UnipinPackage } from "@/data/unipinPackages";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { createOrder, generateOrderNumber } from "@/lib/orderApi";
import { supabase } from "@/integrations/supabase/client";
import { GamePageDescription } from "@/components/GamePageDescription";
import { ProductHeroCard } from "@/components/product/ProductHeroCard";
import { OrderSummarySidebar } from "@/components/product/OrderSummarySidebar";
import productUnipin from "@/assets/product-unipin.jpg";

const UnipinUC = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<UnipinFormData | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<UnipinPackage | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [voucherCode, setVoucherCode] = useState<string | null>(null);

  const handleFormDataChange = (data: UnipinFormData | null, isValid: boolean) => {
    setFormData(data);
    setIsFormValid(isValid && !!data?.email);
  };

  const generateShortOrderId = async (): Promise<string> => {
    return await generateOrderNumber();
  };

  const handleReviewOrder = async () => {
    if (!user) {
      toast({
        title: "Please login",
        description: "You must be logged in to place an order",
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

  const totalPrice = selectedPackage ? selectedPackage.price * purchaseQuantity : 0;
  const totalItems = selectedPackage ? selectedPackage.quantity * purchaseQuantity : 0;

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

      const { data: voucher, error: voucherError } = await (supabase as any)
        .from('vouchers')
        .select('*')
        .eq('product_type', 'unipin')
        .eq('package_id', selectedPackage.id)
        .eq('status', 'available')
        .limit(1)
        .single();

      let assignedVoucherCode = null;
      if (voucher && !voucherError) {
        assignedVoucherCode = voucher.code;
        await (supabase as any)
          .from('vouchers')
          .update({
            status: 'used',
            used_by: user!.id,
            used_at: new Date().toISOString(),
            order_id: orderId
          })
          .eq('id', voucher.id);
      }

      await createOrder({
        order_number: orderId,
        product_category: 'unipin',
        product_name: 'UniPin Voucher',
        package_name: selectedPackage.name,
        quantity: totalItems,
        price: priceToCharge,
        coupon_code: couponCode,
        product_details: {
          email: formData.email,
          whatsapp: formData.whatsapp || "",
          purchase_quantity: purchaseQuantity,
          unit_price: selectedPackage.price,
          unit_quantity: selectedPackage.quantity,
          voucher_code: assignedVoucherCode
        }
      });

      setVoucherCode(assignedVoucherCode);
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
    setVoucherCode(null);
  };

  const canReviewOrder = isFormValid && selectedPackage;

  return (
    <div className="min-h-screen bg-background pb-20">
      <UnipinProductHeader />
      
      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 max-w-6xl animate-fade-in">
        {/* Top Product Hero Card (Matching Reference Image) */}
        <ProductHeroCard
          title="UniPin UC Points"
          badgeText="Instant UC Point"
          description="Instant official UniPin voucher codes delivered directly to your email address."
          image={productUnipin}
          rating="4.9"
          trustedCount="25K+ Customers"
          deliveryTime="Instant Email Voucher"
          regionNotice="Official UniPin Partner"
          productKey="unipin"
        />

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 (Account Details) + Step 2 (Choose your pack) */}
          <div className="lg:col-span-8 space-y-6">
            <section>
              <UnipinUserInputForm 
                onDataChange={handleFormDataChange}
                initialData={formData || undefined}
              />
            </section>

            <section>
              <UnipinPackageSelector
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
                  itemLabel="UC Points"
                />
              </section>
            )}

            <section>
              <GamePageDescription slug="unipin-uc" />
            </section>
          </div>

          {/* Right Column: Sticky Order Summary Card */}
          <aside className="lg:col-span-4">
            <OrderSummarySidebar
              productTitle="UNIPIN VOUCHER"
              productImage={productUnipin}
              selectedPackageName={
                selectedPackage
                  ? `${selectedPackage.quantity * purchaseQuantity} UC Points`
                  : null
              }
              accountId={formData?.email || null}
              region="Nepal / Global"
              packPrice={totalPrice}
              currency="रू"
              onPayNow={handleReviewOrder}
              isReadyToPay={Boolean(canReviewOrder)}
              disabledReason={
                !formData?.email
                  ? "Enter Delivery Email"
                  : !selectedPackage
                  ? "Select a Voucher Pack"
                  : undefined
              }
            />
          </aside>
        </div>
      </main>

      {selectedPackage && formData && (
        <UnipinOrderReview
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          onConfirm={handleConfirmPurchase}
          pendingOrder={{
            order_number: orderId,
            product_category: 'unipin',
            product_name: 'UniPin UC',
            package_name: selectedPackage.name,
            quantity: totalItems,
            price: totalPrice,
            product_details: {
              email: formData.email,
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
          purchaseQuantity={purchaseQuantity}
          totalPrice={totalPrice}
          totalItems={totalItems}
        />
      )}

      <UnipinSuccessModal
        isOpen={isSuccessOpen}
        onClose={() => setIsSuccessOpen(false)}
        orderId={orderId}
        onTopUpAgain={handleTopUpAgain}
        voucherCode={voucherCode}
      />
    </div>
  );
};

export default UnipinUC;
