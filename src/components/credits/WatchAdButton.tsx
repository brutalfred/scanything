import { useState } from "react";
import { Clapperboard, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { claimAdReward, getAdRewardStatus, startAdRewardSession } from "@/lib/ad-reward.functions";
import { supabase } from "@/integrations/supabase/client";
import { adsAvailable, showRewardedAd } from "@/lib/admob";

/**
 * Shared "Watch an ad for 5 credits" entry point.
 * Renders nothing outside the Android app or when signed out.
 *
 * Tapping it starts the rewarded ad straight away — no confirmation dialog.
 * The 5 ads/day cap is enforced server-side, so every instance stays in sync.
 */
export function WatchAdButton({
  signedIn,
  variant = "full",
  onRewarded,
  className,
}: {
  signedIn: boolean;
  variant?: "full" | "icon" | "compact";
  onRewarded?: () => void;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();

  if (!signedIn || !adsAvailable()) return null;

  async function watchAndClaim() {
    if (busy) return;
    setBusy(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Sign in to earn credits from ads.");
      const status = await getAdRewardStatus();
      if (status.claimsToday >= status.dailyLimit) {
        toast.error(`Daily limit reached — ${status.dailyLimit} ads per day.`);
        return;
      }
      const { sessionId } = await startAdRewardSession();
      const earned = await showRewardedAd(sessionId);
      if (!earned) {
        toast.error("Ad closed early — no credits added.");
        return;
      }
      // Google confirms the view to our server; wait for that confirmation.
      let verified = false;
      for (let i = 0; i < 10 && !verified; i++) {
        await new Promise((r) => setTimeout(r, 1500));
        const res = await claimAdReward({ data: { before: status.claimsToday } });
        verified = res.verified;
      }
      if (verified) {
        toast.success("+5 credits added — thanks for watching!");
      } else {
        toast.message("Confirming your ad — credits will appear shortly.");
      }
      void queryClient.invalidateQueries({ queryKey: ["credits"] });
      onRewarded?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No ad available right now. Try again soon.");
    } finally {
      setBusy(false);
    }
  }

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={() => void watchAndClaim()}
        disabled={busy}
        aria-label="Watch an ad for 5 credits"
        title="Watch an ad for 5 credits"
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-primary/40 bg-card/60 px-2.5 py-1 text-xs font-semibold text-primary gold-glow backdrop-blur transition-colors hover:bg-primary/10 disabled:opacity-50",
          className,
        )}
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Clapperboard className="h-3.5 w-3.5" />
        )}
        +5
      </button>
    );
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={() => void watchAndClaim()}
        disabled={busy}
        aria-label="Watch an ad for 5 credits"
        title="Watch an ad for 5 credits"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-primary/40 bg-card text-primary gold-glow transition-colors hover:bg-primary/10 disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clapperboard className="h-4 w-4" />}
      </button>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void watchAndClaim()}
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-primary/60 px-3 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clapperboard className="h-4 w-4" />}
        {busy ? "Loading ad…" : "Watch an ad for 5 credits"}
      </button>
      <p className="mt-1.5 text-center text-[11px] text-muted-foreground">
        Up to 5 rewarded ads per day.
      </p>
    </div>
  );
}
