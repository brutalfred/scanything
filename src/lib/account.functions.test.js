import { afterEach, expect, mock, test } from "bun:test";

// Exercise the real handlers without deleting any live account or data.
mock.module("@tanstack/react-start", () => ({
  createServerFn: () => ({
    middleware() {
      return this;
    },
    inputValidator() {
      return this;
    },
    handler(handler) {
      return handler;
    },
  }),
}));
mock.module("@/integrations/supabase/auth-middleware", () => ({
  requireSupabaseAuth: {},
}));

let databaseError = null;
let authError = null;
let rejection = null;
const deletes = [];
const authDeletes = [];
mock.module("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from(table) {
      return {
        delete: () => ({
          eq: async (column, userId) => {
            deletes.push({ table, column, userId });
            if (rejection) throw rejection;
            return { error: databaseError };
          },
        }),
      };
    },
    auth: {
      admin: {
        deleteUser: async (userId) => {
          authDeletes.push(userId);
          return { error: authError };
        },
      },
    },
  },
}));

const { deleteMyData, deleteMyAccount } = await import("./account.functions.ts");
const context = { userId: "signed-in-user" };
afterEach(() => {
  databaseError = authError = rejection = null;
  deletes.length = authDeletes.length = 0;
});

async function expectPrivateFailure(promise) {
  let failure;
  try {
    await promise;
  } catch (error) {
    failure = error;
  }
  expect(failure).toBeInstanceOf(Error);
  expect(failure.message).not.toContain("private_schema_marker");
  expect(failure.message).not.toContain("scan_history");
  expect(failure.message).not.toContain("ai_usage");
  expect(failure.message).not.toContain("auth_internal_marker");
  expect(failure.cause).toBeUndefined();
}

test("selected-data deletion conceals database errors and stops", async () => {
  databaseError = { message: "scan_history private_schema_marker" };
  await expectPrivateFailure(deleteMyData({ context, data: { categories: ["activity"] } }));
  expect(deletes).toEqual([{ table: "account_visits", column: "user_id", userId: context.userId }]);
});

test("account deletion conceals database errors and stops before deleting identity", async () => {
  databaseError = { message: "ai_usage private_schema_marker" };
  await expectPrivateFailure(deleteMyAccount({ context }));
  expect(deletes).toHaveLength(1);
  expect(authDeletes).toHaveLength(0);
});

test("account deletion conceals identity-service errors", async () => {
  authError = { message: "auth_internal_marker private_schema_marker" };
  await expectPrivateFailure(deleteMyAccount({ context }));
  expect(authDeletes).toEqual([context.userId]);
});

test("both deletion handlers conceal unexpected backend rejections", async () => {
  rejection = new Error("private_schema_marker");
  await expectPrivateFailure(deleteMyData({ context, data: { categories: ["scan_history"] } }));
  await expectPrivateFailure(deleteMyAccount({ context }));
});

test("successful deletion remains scoped to the signed-in user", async () => {
  expect(await deleteMyData({ context, data: { categories: ["activity"] } })).toEqual({
    deleted: ["account_visits", "daily_free_scans"],
  });
  expect(await deleteMyAccount({ context })).toEqual({ deleted: true });
  expect(
    deletes.every(({ column, userId }) => column === "user_id" && userId === context.userId),
  ).toBe(true);
  expect(deletes).toHaveLength(10);
  expect(authDeletes).toEqual([context.userId]);
});
