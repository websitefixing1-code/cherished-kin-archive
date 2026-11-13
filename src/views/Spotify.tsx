import { ComingSoonProductPage } from "@/components/product/ComingSoonProductPage";
import image from "@/assets/product-spotify.jpg";

const Spotify = () => (
  <ComingSoonProductPage
    productKey="spotify"
    title="Spotify"
    subtitle="Spotify Premium — ad-free music, offline downloads"
    image={image}
    inputLabel="Your Spotify account email"
    packages={[
      { id: "sp-1", name: "1 Month Premium", detail: "Individual" },
      { id: "sp-3", name: "3 Months Premium", detail: "Individual" },
      { id: "sp-6", name: "6 Months Premium", detail: "Popular" },
      { id: "sp-12", name: "12 Months Premium", detail: "Best value" },
    ]}
  />
);

export default Spotify;
