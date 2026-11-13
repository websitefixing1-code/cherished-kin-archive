import { Header } from "@/components/Header";
import { HeroBanner } from "@/components/HeroBanner";
import { OpeningHours } from "@/components/OpeningHours";
import { NewArrivals } from "@/components/NewArrivals";
import { ProductTabs } from "@/components/ProductTabs";
import { WhyChooseUs } from "@/components/WhyChooseUs";
import { CustomerReviews } from "@/components/CustomerReviews";
import { Footer } from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="container mx-auto px-2 sm:px-4 pt-4 sm:pt-8 pb-2 sm:pb-4">
          <HeroBanner />
        </section>

        {/* Live Orders Bar */}
        <OpeningHours />

        {/* New Arrivals Product Carousel */}
        <NewArrivals />

        {/* Product Tabs */}
        <ProductTabs />

        {/* Why Choose Us */}
        <WhyChooseUs />

        {/* Customer Reviews */}
        <CustomerReviews />
      </main>

      <Footer />

    </div>
  );
};

export default Index;
