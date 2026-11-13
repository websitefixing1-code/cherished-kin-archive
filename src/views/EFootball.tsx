import { ComingSoonProductPage } from "@/components/product/ComingSoonProductPage";
import image from "@/assets/product-efootball.jpg";

const EFootball = () => (
  <ComingSoonProductPage
    productKey="efootball"
    title="eFootball"
    subtitle="eFootball Coins top-up — fast and secure"
    image={image}
    inputLabel="Your eFootball ID"
    packages={[
      { id: "ef-100", name: "100 Coins", detail: "Starter pack" },
      { id: "ef-300", name: "300 Coins", detail: "Popular" },
      { id: "ef-560", name: "560 Coins", detail: "Value pack" },
      { id: "ef-1200", name: "1200 Coins", detail: "Best value" },
      { id: "ef-2400", name: "2400 Coins", detail: "Pro pack" },
      { id: "ef-6000", name: "6000 Coins", detail: "Ultimate" },
    ]}
  />
);

export default EFootball;
