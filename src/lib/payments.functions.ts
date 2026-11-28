import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { gatewayFetch } from "@/lib/paddle.server";
import { CREDIT_PACKS } from "@/lib/credit-packs";
import { PADDLE_SUBSCRIPTION_PRICE_IDS } from "@/lib/plan-mapping";

const PriceSchema = z.object({
  priceId: z.string().min(1).max(120),
  environment: z.enum(["sandbox", "live"]),
});

/** Resolves a known price for a signed-in buyer and signs the checkout owner. */
export const resolvePaddlePrice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => PriceSchema.parse(data))
  .handler(async ({ data, context }) => {
    const known = new Set<string>([
      ...CREDIT_PACKS.map((p) => p.priceId),
      ...Object.keys(PADDLE_SUBSCRIPTION_PRICE_IDS),
    ]);
    if (!known.has(data.priceId)) throw new Error("Price not found");
    const response = await gatewayFetch(
      data.environment,
      `/prices?external_id=${encodeURIComponent(data.priceId)}`,
    );
    const result = (await response.json()) as { data?: Array<{ id: string }> };
    const first = result.data?.[0];
    if (!first) throw new Error("Price not found");
    const { signCheckoutOwner } = await import("@/lib/checkout-sig.server");
    return {
      id: first.id,
      userId: context.userId,
      ownerSig: await signCheckoutOwner(context.userId),
    };
  });
