import { expect, test } from "bun:test";
import { SIGNUP_GRANT } from "./credits.ts";

test("new accounts receive a 20-credit welcome reward", () => {
  expect(SIGNUP_GRANT).toBe(20);
});