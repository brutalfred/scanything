import { expect, test } from "bun:test";
import { PLAN_WAIVED_REASONS, SUBSCRIPTION_PRICE_LABELS } from "./plan-mapping";
import { CREDIT_COSTS } from "./credits";
import { CREDIT_PACKS } from "./credit-packs";

test("pricing update preserves existing monthly subscription prices", () => {
  expect(SUBSCRIPTION_PRICE_LABELS).toEqual({ pro: "$9.99/mo", max: "$19.99/mo" });
});

test("pricing update preserves credit pack prices and quantities", () => {
  expect(CREDIT_PACKS.map(({ priceLabel, credits }) => ({ priceLabel, credits }))).toEqual([
    { priceLabel: "$1", credits: 12 },
    { priceLabel: "$5", credits: 66 },
    { priceLabel: "$10", credits: 140 },
    { priceLabel: "$50", credits: 800 },
  ]);
});

test("resale actions retain their credit costs and are waived by both plans", () => {
  const expected = { photo_scan: 2, resale_listing: 1, analyze_further: 2, ask_ai: 1, load_more: 1 };
  for (const [reason, cost] of Object.entries(expected)) {
    expect(CREDIT_COSTS[reason]).toBe(cost);
    expect(PLAN_WAIVED_REASONS.pro.includes(reason)).toBe(true);
    expect(PLAN_WAIVED_REASONS.max.includes(reason)).toBe(true);
  }
});

test("only Max waives Authenticate and legacy live scan charges", () => {
  expect(CREDIT_COSTS.authenticate).toBe(2);
  expect(CREDIT_COSTS.quick_scan).toBe(1);
  for (const reason of ["authenticate", "quick_scan", "analyze_further_live"]) {
    expect(PLAN_WAIVED_REASONS.pro.includes(reason)).toBe(false);
    expect(PLAN_WAIVED_REASONS.max.includes(reason)).toBe(true);
  }
});