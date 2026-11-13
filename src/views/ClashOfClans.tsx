import { ComingSoonProductPage } from "@/components/product/ComingSoonProductPage";
import image from "@/assets/game-coc.jpg";

const ClashOfClans = () => (
  <ComingSoonProductPage
    productKey="clash-of-clans"
    title="Clash of Clans"
    subtitle="Gems and Gold Pass top-up for your village"
    image={image}
    inputLabel="Your Supercell ID / player tag"
    packages={[
      { id: "coc-80", name: "80 Gems", detail: "Starter" },
      { id: "coc-500", name: "500 Gems", detail: "Popular" },
      { id: "coc-1200", name: "1200 Gems", detail: "Value pack" },
      { id: "coc-2500", name: "2500 Gems", detail: "Big pack" },
      { id: "coc-6500", name: "6500 Gems", detail: "Ultimate" },
      { id: "coc-gold", name: "Gold Pass", detail: "Monthly pass" },
    ]}
  />
);

export default ClashOfClans;
