import { ComingSoonProductPage } from "@/components/product/ComingSoonProductPage";
import image from "@/assets/product-capcut.jpg";

const CapCutPro = () => (
  <ComingSoonProductPage
    productKey="capcut"
    title="CapCut Pro"
    subtitle="CapCut Pro — premium effects, no watermark"
    image={image}
    inputLabel="Your CapCut account email"
    packages={[
      { id: "cc-1", name: "1 Month Pro", detail: "Full access" },
      { id: "cc-3", name: "3 Months Pro", detail: "Save more" },
      { id: "cc-6", name: "6 Months Pro", detail: "Popular" },
      { id: "cc-12", name: "12 Months Pro", detail: "Best value" },
    ]}
  />
);

export default CapCutPro;
