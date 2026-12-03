import { createFileRoute, Link } from "@tanstack/react-router";
import { Coins, Check, Sparkles, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CREDIT_PACKS } from "@/lib/credit-packs";
import { CREDIT_COSTS, SIGNUP_GRANT } from "@/lib/credits";
import type { CreditReason } from "@/lib/credits";
import { PLAN_WAIVED_REASONS, SUBSCRIPTION_PRICE_LABELS } from "@/lib/plan-mapping";


export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Resale Scanner Pricing & Plan Limits — Scanything" },
      {
        name: "description",
        content: "Compare Scanything resale scanner credit packs, Pro and Max. See the costs for resale scans, listing drafts and item analysis before choosing a plan.",
      },
      { property: "og:title", content: "Resale Scanner Pricing & Plan Limits — Scanything" },
      {
        property: "og:description",
        content: "Resale scan credits or a monthly plan: compare prices and see which resale actions are included in Pro and Max.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://scanything.app/pricing" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://scanything.app/pricing" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          name: "Scanything scan credits",
          description:
            "Prepaid credit packs used for AI resale photo scans, resale listing drafts and deeper item analysis in Scanything.",
          brand: { "@type": "Brand", name: "Scanything" },
          url: "https://scanything.app/pricing",
          offers: CREDIT_PACKS.map((pack) => ({
            "@type": "Offer",
            name: `${pack.label} — ${pack.credits} credits`,
            price: pack.priceLabel.replace("$", ""),
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: "https://scanything.app/pricing",
          })),
        }),
      },
    ],
  }),

  component: PricingPage,
});

const FEATURES = [
  "Identify secondhand items from a photo",
  "Estimated resale values and sell-or-skip verdicts",
  "Profit estimates with purchase costs and selling fees",
  "Marketplace suggestions and price-comparison links",
  "AI listing drafts and follow-up item questions",
  "Scan history and haul sorting",
];

const RESALE_ACTIONS: { reason: CreditReason; label: string }[] = [
  { reason: "photo_scan", label: "Resale photo scan" },
  { reason: "resale_listing", label: "Generate a resale listing draft" },
  { reason: "analyze_further", label: "Analyze an item further" },
  { reason: "ask_ai", label: "Ask AI a follow-up question" },
  { reason: "load_more", label: "Find more items in the same photo" },
];

function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="text-sm font-medium text-primary hover:underline">
            ← Back to Scanything
          </Link>
          <span className="text-xs text-muted-foreground">Pricing</span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        <div className="text-center">
          <h1 className="text-4xl font-bold gold-text sm:text-5xl">Scanything resale scanner pricing</h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
            Check what secondhand finds could be worth. Use prepaid credits for occasional scans, or choose Pro or Max for unlimited resale photo scans and included follow-up actions.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {(["pro", "max"] as const).map((plan) => (
            <div
              key={plan}
              className={`relative flex flex-col rounded-lg border-2 p-5 ${
                plan === "max"
                  ? "border-primary bg-primary/10 gold-glow"
                  : "border-border bg-secondary/30"
              }`}
            >
              {plan === "max" && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase text-primary-foreground">
                  Best value
                </span>
              )}
              <div className="mb-2 flex items-center gap-2">
                <Crown className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  {plan === "max" ? "Scanything Max" : "Scanything Pro"}
                </h2>
              </div>
              <div className="mb-3 text-3xl font-bold text-primary">
                {SUBSCRIPTION_PRICE_LABELS[plan]}
              </div>
              <p className="mb-5 text-sm text-muted-foreground">
                {plan === "max"
                  ? "All the resale features in Pro, plus broader coverage for additional scan actions."
                  : "Unlimited resale photo scans and included item-analysis and listing actions."}
              </p>
              <ul className="mb-5 space-y-2 text-sm text-muted-foreground">
                {(
                  plan === "max"
                    ? [
                        "Unlimited resale photo scans",
                        "Listing drafts, Analyze Further and Ask AI included",
                        "Load more items without spending credits",
                        "Authenticate checks included, when available",
                        "Cancel any time",
                      ]
                    : [
                        "Unlimited resale photo scans",
                        "Listing drafts, Analyze Further and Ask AI included",
                        "Load more items without spending credits",
                        `Authenticate checks cost ${CREDIT_COSTS.authenticate} credits, when available`,
                        "Cancel any time",
                      ]
                ).map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button asChild className="mt-auto w-full">
                <Link to="/">Get {plan === "max" ? "Max" : "Pro"}</Link>
              </Button>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-5 max-w-3xl text-sm text-muted-foreground">
          Pro and Max cover the same actions in the current resale scanner. Max also waives credit charges for legacy live / quick scans and Authenticate checks; Pro does not. These additional scan modes are not selectable in the current resale-focused app. Subscriptions do not add credits to your balance: included actions simply do not deduct them.
        </p>

        <div className="mt-12 text-center">
          <p className="text-sm font-medium text-muted-foreground">Or top up with credits</p>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CREDIT_PACKS.map((pack) => (
            <div
              key={pack.priceId}
              className={`relative flex flex-col rounded-lg border-2 p-5 transition-transform hover:-translate-y-1 ${
                pack.best
                  ? "border-primary bg-primary/10 gold-glow"
                  : "border-border bg-secondary/30 hover:border-primary/40"
              }`}
            >
              {pack.best && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase text-primary-foreground">
                  Best value
                </span>
              )}
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-foreground">{pack.label}</h2>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-primary">{pack.priceLabel}</span>
                  <span className="text-sm text-muted-foreground">one-time</span>
                </div>
              </div>

              <div className="mb-4 flex items-center gap-2 text-foreground">
                <Coins className="h-5 w-5 text-primary" />
                <span className="text-2xl font-bold tabular-nums">{pack.credits}</span>
                <span className="text-sm text-muted-foreground">credits</span>
              </div>

              <p className="mb-5 text-sm text-muted-foreground">
                {pack.photoScans} resale photo scans if used only for scanning. Follow-up actions use credits separately.
              </p>

              <Button asChild className="mt-auto w-full">
                <Link to="/">Get started</Link>
              </Button>
            </div>
          ))}
        </div>


        <section className="mt-14 border-y border-border py-8">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-foreground">
            <Sparkles className="h-5 w-5 text-primary" />
            Resale action costs and plan coverage
          </h2>
          <p className="mb-6 text-sm text-muted-foreground">Without a subscription, each action below uses prepaid credits. Included means no credits are deducted while that subscription is active.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="pb-3 pr-4 font-semibold">Action</th>
                  <th scope="col" className="pb-3 pr-4 font-semibold">Credits</th>
                  <th scope="col" className="pb-3 pr-4 font-semibold">Pro</th>
                  <th scope="col" className="pb-3 font-semibold">Max</th>
                </tr>
              </thead>
              <tbody>
                {RESALE_ACTIONS.map(({ reason, label }) => (
                  <tr key={reason} className="border-b border-border/60 last:border-b-0">
                    <th scope="row" className="py-3 pr-4 font-normal text-muted-foreground">{label}</th>
                    <td className="py-3 pr-4 tabular-nums">{CREDIT_COSTS[reason]}</td>
                    {(["pro", "max"] as const).map((plan) => (
                      <td key={plan} className="py-3 pr-4">{PLAN_WAIVED_REASONS[plan].includes(reason) ? "Included" : `${CREDIT_COSTS[reason]} credits`}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          <section>
            <h2 className="mb-4 text-lg font-semibold text-foreground">Built for secondhand finds</h2>
            <ul className="space-y-3">
              {FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-muted-foreground">AI values are estimates, not guaranteed sale prices. Price-comparison links are not verified completed sales, and AI authenticity checks are not certification.</p>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-semibold text-foreground">Try it with welcome credits</h2>
            <p className="text-sm text-muted-foreground">
              New Scanything accounts receive a one-time welcome reward of {SIGNUP_GRANT} free credits, subject to signup abuse protections. That covers {SIGNUP_GRANT / CREDIT_COSTS.photo_scan} resale photo scans if you use no credits on follow-up actions. Buy a credit pack any time from the credit counter in the app.
            </p>
            <div className="mt-6">
              <Button asChild variant="outline">
                <Link to="/">Open the scanner</Link>
              </Button>
            </div>
          </section>
        </div>

        <div className="mt-12 text-center">
          <PaymentProcessorNote />
        </div>
      </main>
    </div>
  );
}

function PaymentProcessorNote() {
  return (
    <p className="text-xs text-muted-foreground">
      In the Android app, purchases are handled securely by Google Play billing.
      On the web, subscriptions and credit packs are processed by Paddle.
    </p>
  );
}

