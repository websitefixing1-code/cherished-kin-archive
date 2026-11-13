export const PRODUCTION_ORIGIN = "https://babagamingstore.com";

export function productionUrl(path = "/"): string {
  return new URL(path, `${PRODUCTION_ORIGIN}/`).toString();
}

export function productionUrlForCurrentPage(): string {
  if (typeof window === "undefined") return PRODUCTION_ORIGIN;
  return productionUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`);
}