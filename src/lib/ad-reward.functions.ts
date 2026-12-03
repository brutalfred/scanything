import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type AdRewardStatus = {
  claimsToday: number;
  dailyLimit: number;
};

export type AdRewardResult = {
  status: "granted" | "limit_reached";
  balance: number;
  claimsToday: number;
  dailyLimit: number;
};

/** How many rewarded commercials the signed-in account has watched today. */
export const getAdRewardStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdRewardStatus> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("get_ad_reward_status_for", {
      _user_id: context.userId,
    });
    if (error) throw new Error(error.message);
    const row = Array.isArray(data) ? data[0] : data;
    return {
      claimsToday: Number(row?.claims_today ?? 0),
      dailyLimit: Number(row?.daily_limit ?? 5),
    };
  });

/**
 * Issues a one-time ticket tied to the signed-in account. The app passes it to
 * AdMob as SSV custom data, and the verified callback credits only its owner.
 */
export const startAdRewardSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ sessionId: string }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("ad_reward_sessions")
      .insert({ user_id: context.userId })
      .select("id")
      .single();
    if (error || !data) throw new Error("Could not start the ad. Please try again.");
    return { sessionId: data.id };
  });

/**
 * Ad credits are granted only by Google's verified server callback
 * (/api/public/admob/ssv). This just reports the current state so the app can
 * show the new balance once the callback has landed.
 */
export const claimAdReward = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { before: number }) => ({ before: Math.max(0, Math.floor(Number(d?.before) || 0)) }))
  .handler(async ({ data, context }): Promise<AdRewardResult & { verified: boolean }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: st, error }, { data: cs }] = await Promise.all([
      supabaseAdmin.rpc("get_ad_reward_status_for", { _user_id: context.userId }),
      supabaseAdmin.from("credit_accounts").select("balance").eq("user_id", context.userId).maybeSingle(),
    ]);
    if (error) throw new Error(error.message);
    const row = Array.isArray(st) ? st[0] : st;
    const claimsToday = Number(row?.claims_today ?? 0);
    const dailyLimit = Number(row?.daily_limit ?? 5);
    const verified = claimsToday > data.before;
    return {
      status: verified ? "granted" : "limit_reached",
      verified,
      balance: Number(cs?.balance ?? 0),
      claimsToday,
      dailyLimit,
    };
  });
