import { createFileRoute } from "@tanstack/react-router";
import { verifyAdmobSsv } from "@/lib/admob-ssv.server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Google AdMob calls this after a rewarded ad is fully watched. Credits are
// granted only here, after the callback's signature is verified.
export const Route = createFileRoute("/api/public/admob/ssv")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const params = await verifyAdmobSsv(url.search);
        if (!params) return new Response("invalid signature", { status: 403 });

        const userId = params.get("user_id") ?? "";
        const txn = params.get("transaction_id") ?? "";
        // Google's console "verify URL" test sends no user id; acknowledge it.
        if (!UUID.test(userId) || !txn) return new Response("ok", { status: 200 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.rpc("claim_verified_ad_reward", {
          _user_id: userId,
          _transaction_id: txn.slice(0, 200),
        });
        if (error) {
          console.error("[admob-ssv] claim failed", error.message);
          return new Response("error", { status: 500 });
        }
        return new Response("ok", { status: 200 });
      },
    },
  },
});
