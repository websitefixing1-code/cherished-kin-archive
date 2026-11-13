/**
 * Baba Gaming — approved product allow-list.
 * Only these 14 products may be displayed or sold anywhere on the site.
 * Anything else coming from the database is hidden (not deleted).
 */
import gameFreefire from "@/assets/product-freefire.jpg";
import gamePubg from "@/assets/game-pubg.jpg";
import gameMl from "@/assets/product-ml.jpg";
import gameRoblox from "@/assets/roblox-new.jpg";
import gameCoc from "@/assets/game-coc.jpg";
import productNetflix from "@/assets/product-netflix.jpg";
import productYoutube from "@/assets/product-youtube.jpg";
import productChatgpt from "@/assets/product-chatgpt.jpg";
import productUnipin from "@/assets/product-unipin.jpg";
import productSmile from "@/assets/product-smile.jpg";
import productEfootball from "@/assets/product-efootball.jpg";
import productPrime from "@/assets/product-primevideo.jpg";
import productSpotify from "@/assets/product-spotify.jpg";
import productCapcut from "@/assets/product-capcut.jpg";

export type ProductGroup = "topup" | "subscription";

export interface ApprovedProduct {
  key: string;
  name: string;
  /** lowercase match fragments used to recognise database titles */
  aliases: string[];
  route: string;
  image: string;
  group: ProductGroup;
}

export const APPROVED_PRODUCTS: ApprovedProduct[] = [
  { key: "free-fire", name: "Free Fire", aliases: ["free fire", "freefire", "ff diamond"], route: "/product/freefire-diamond", image: gameFreefire, group: "topup" },
  { key: "pubg", name: "PUBG Mobile", aliases: ["pubg"], route: "/product/pubg-mobile", image: gamePubg, group: "topup" },
  { key: "mobile-legends", name: "Mobile Legends", aliases: ["mobile legends", "mlbb", "mobile legend"], route: "/product/mobile-legends", image: gameMl, group: "topup" },
  { key: "efootball", name: "eFootball", aliases: ["efootball", "e-football", "pes"], route: "/product/efootball", image: productEfootball, group: "topup" },
  { key: "roblox", name: "Roblox", aliases: ["roblox", "robux"], route: "/product/roblox-topup", image: gameRoblox, group: "topup" },
  { key: "clash-of-clans", name: "Clash of Clans", aliases: ["clash of clans", "coc"], route: "/product/clash-of-clans", image: gameCoc, group: "topup" },
  { key: "netflix", name: "Netflix", aliases: ["netflix"], route: "/product/netflix", image: productNetflix, group: "subscription" },
  { key: "prime-video", name: "Prime Video", aliases: ["prime video", "amazon prime"], route: "/product/prime-video", image: productPrime, group: "subscription" },
  { key: "spotify", name: "Spotify", aliases: ["spotify"], route: "/product/spotify", image: productSpotify, group: "subscription" },
  { key: "youtube", name: "YouTube", aliases: ["youtube"], route: "/product/youtube-premium", image: productYoutube, group: "subscription" },
  { key: "chatgpt", name: "ChatGPT", aliases: ["chatgpt", "chat gpt", "openai"], route: "/product/chatgpt-plus", image: productChatgpt, group: "subscription" },
  { key: "capcut", name: "CapCut Pro", aliases: ["capcut"], route: "/product/capcut-pro", image: productCapcut, group: "subscription" },
  { key: "unipin", name: "UniPin", aliases: ["unipin"], route: "/product/unipin-uc", image: productUnipin, group: "topup" },
  { key: "smile-coin", name: "Smile Coin", aliases: ["smile coin", "smilecoin", "smile"], route: "/product/smile-coin", image: productSmile, group: "topup" },
];

export const APPROVED_KEYS = APPROVED_PRODUCTS.map((p) => p.key);

/** Find the approved product a free-form title/route belongs to, if any. */
export function matchApprovedProduct(title?: string | null, link?: string | null): ApprovedProduct | undefined {
  const t = (title || "").toLowerCase().trim();
  const l = (link || "").toLowerCase().trim();
  return APPROVED_PRODUCTS.find(
    (p) =>
      (t && p.aliases.some((a) => t.includes(a))) ||
      (l && (l === p.route || l.endsWith(p.route)))
  );
}

export function isApprovedProduct(title?: string | null, link?: string | null): boolean {
  return !!matchApprovedProduct(title, link);
}

/** Filter any database-driven list down to the approved products. */
export function filterApproved<T extends { title?: string | null; link?: string | null; name?: string | null }>(
  items: T[]
): T[] {
  return items.filter((i) => isApprovedProduct(i.title ?? i.name, i.link));
}

/** Products that should exist in the catalogue even when absent from the database. */
export function approvedProductsAsCards() {
  return APPROVED_PRODUCTS.map((p) => ({
    id: `approved-${p.key}`,
    title: p.name,
    image: p.image,
    link: p.route,
    group: p.group,
  }));
}
