import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

test("seven-day check-in displays a 25-credit reward", () => {
  const source = readFileSync(new URL("./checkin.functions.ts", import.meta.url), "utf8");
  expect(source.match(/export const CHECKIN_GOAL = (\d+)/)?.[1]).toBe("7");
  expect(source.match(/export const CHECKIN_REWARD = (\d+)/)?.[1]).toBe("25");
});