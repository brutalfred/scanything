/** Selling-platform fee presets used by the flip profit calculator. */
export const FLIP_PLATFORMS = [
  { id: "ebay", label: "eBay", feePct: 13.25, fixedFee: 0.4 },
  { id: "mercari", label: "Mercari", feePct: 10, fixedFee: 0.5 },
  { id: "poshmark", label: "Poshmark", feePct: 20, fixedFee: 0 },
  { id: "etsy", label: "Etsy", feePct: 9.5, fixedFee: 0.45 },
  { id: "local", label: "Local / Marketplace (no fees)", feePct: 0, fixedFee: 0 },
] as const;

export type FlipPlatformId = (typeof FLIP_PLATFORMS)[number]["id"];

export type FlipResult = {
  fees: number;
  net: number;
  profit: number;
  /** Profit as % of buy price; null when buy price is 0. */
  roiPct: number | null;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Net profit after platform fees and shipping.
 * Fees are charged on sale price + shipping the buyer pays is ignored:
 * shippingCost is what the seller pays out of pocket.
 */
export function computeFlip(
  buyPrice: number,
  sellPrice: number,
  platform: FlipPlatformId,
  shippingCost = 0,
): FlipResult {
  const p = FLIP_PLATFORMS.find((x) => x.id === platform) ?? FLIP_PLATFORMS[0];
  const buy = Math.max(0, buyPrice || 0);
  const sell = Math.max(0, sellPrice || 0);
  const ship = Math.max(0, shippingCost || 0);
  const fees = sell > 0 ? round2((sell * p.feePct) / 100 + p.fixedFee) : 0;
  const net = round2(sell - fees - ship);
  const profit = round2(net - buy);
  const roiPct = buy > 0 ? Math.round((profit / buy) * 100) : null;
  return { fees, net, profit, roiPct };
}

/** Sort for a haul: worth-selling first, then highest typical resale. */
export function sortByResaleValue<T extends { resale?: { typical: number; verdict: string } }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) => {
    const av = a.resale?.verdict === "sell" ? 1 : 0;
    const bv = b.resale?.verdict === "sell" ? 1 : 0;
    if (av !== bv) return bv - av;
    return (b.resale?.typical ?? -1) - (a.resale?.typical ?? -1);
  });
}
