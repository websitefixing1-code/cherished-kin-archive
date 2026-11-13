import { useMemo } from "react";
import { useDynamicProducts } from "@/hooks/useDynamicProducts";
import { APPROVED_PRODUCTS, matchApprovedProduct, type ProductGroup } from "@/config/products";

export interface CatalogItem {
  key: string;
  title: string;
  image: string;
  link: string;
  group: ProductGroup;
  badgeText?: string;
  badgeColor?: string;
  badgeTextColor?: string;
  badgeAnimation?: string;
}

/**
 * The site catalogue: always exactly the 14 approved Baba Gaming products,
 * enriched with database images/offer badges where a matching record exists.
 */
export function useCatalog() {
  const { products, loading } = useDynamicProducts();

  const items = useMemo<CatalogItem[]>(() => {
    return APPROVED_PRODUCTS.map((p) => {
      const db = products.find((d) => matchApprovedProduct(d.title, d.link)?.key === p.key);
      return {
        key: p.key,
        title: p.name,
        image: db?.image_url || p.image,
        link: p.route,
        group: p.group,
        badgeText: db?.offer_badge_text || db?.offers?.badge_text || undefined,
        badgeColor: db?.offer_badge_color || db?.offers?.badge_color || undefined,
        badgeTextColor: db?.offers?.badge_text_color || undefined,
        badgeAnimation: db?.offers?.animation_type || undefined,
      };
    });
  }, [products]);

  return { items, loading };
}
