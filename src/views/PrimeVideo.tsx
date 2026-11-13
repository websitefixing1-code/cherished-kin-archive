import { ComingSoonProductPage } from "@/components/product/ComingSoonProductPage";
import image from "@/assets/product-primevideo.jpg";

const PrimeVideo = () => (
  <ComingSoonProductPage
    productKey="prime-video"
    title="Prime Video"
    subtitle="Prime Video subscription — instant activation"
    image={image}
    inputLabel="Your account email"
    packages={[
      { id: "pv-1", name: "1 Month", detail: "Mobile / HD" },
      { id: "pv-3", name: "3 Months", detail: "Save more" },
      { id: "pv-6", name: "6 Months", detail: "Popular" },
      { id: "pv-12", name: "12 Months", detail: "Best value" },
    ]}
  />
);

export default PrimeVideo;
