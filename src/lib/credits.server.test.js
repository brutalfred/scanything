import { beforeEach, expect, mock, test } from "bun:test";

// A user whose only subscription is a test ("sandbox") one.
const rpcCalls = [];
const envQueries = [];
mock.module("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from(table) {
      const filters = {};
      const query = {
        select: () => query,
        eq(column, value) {
          filters[column] = value;
          return query;
        },
        then(resolve) {
          envQueries.push(filters.environment);
          const rows =
            table === "subscriptions" && filters.environment === "sandbox"
              ? [{ plan: "max", product_id: "x", status: "active", current_period_end: null }]
              : [];
          resolve({ data: rows, error: null });
        },
      };
      return query;
    },
    rpc: async (name, args) => {
      rpcCalls.push({ name, args });
      return { data: null, error: null };
    },
  },
}));

const { withCredits, serverPaymentsEnvironment } = await import("./credits.server");

beforeEach(() => {
  rpcCalls.length = 0;
  envQueries.length = 0;
});

test("the live app only honours live subscriptions", () => {
  expect(serverPaymentsEnvironment()).toBe("live");
});

test("a test subscription does not waive credits, even when the caller asks for sandbox", async () => {
  const result = await withCredits("ask_ai", "user-1", async () => "ok", "sandbox");

  expect(result).toBe("ok");
  expect(envQueries).toEqual(["live", "live"]);
  expect(rpcCalls.map((c) => c.name)).toEqual(["spend_credits_for"]);
  expect(rpcCalls[0].args._user_id).toBe("user-1");
});
