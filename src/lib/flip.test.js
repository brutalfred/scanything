import { expect, test } from "bun:test";
import { computeFlip, sortByResaleValue } from "./flip";

test("eBay flip: buy 5, sell 35 nets fees and shipping", () => {
  const r = computeFlip(5, 35, "ebay", 5);
  expect(r.fees).toBe(5.04);
  expect(r.net).toBe(24.96);
  expect(r.profit).toBe(19.96);
  expect(r.roiPct).toBe(399);
});

test("local sale has no fees; free item has no ROI", () => {
  const r = computeFlip(0, 20, "local");
  expect(r.fees).toBe(0);
  expect(r.profit).toBe(20);
  expect(r.roiPct).toBeNull();
});

test("haul sorts worth-selling first, then by value", () => {
  const sorted = sortByResaleValue([
    { n: "a", resale: { typical: 100, verdict: "keep" } },
    { n: "b", resale: { typical: 20, verdict: "sell" } },
    { n: "c", resale: { typical: 50, verdict: "sell" } },
  ]);
  expect(sorted.map((x) => x.n)).toEqual(["c", "b", "a"]);
});
