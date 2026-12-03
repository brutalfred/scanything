import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const URL = "https://scanything.app/guides/what-is-it-worth";
const TITLE = "What Is It Worth? How to Value an Item With an App";
const DESCRIPTION =
  "Find out what an item is worth with Scanything: scan it, check its resale range and adjust for condition, with a worked vintage-camera pricing example.";

const STEPS = [
  {
    name: "Scan the item with your camera",
    text: "Open Scanything and point your camera at the item. The AI names it, its likely brand and category in a few seconds.",
  },
  {
    name: "Get the exact model",
    text: "Tap the item and use Analyze further. Labels, model plates and maker's marks help it narrow a general guess down to a specific product.",
  },
  {
    name: "Read the price range",
    text: "Each item shows an estimated resale range, not one fixed number, because real prices depend on condition, location and demand.",
  },
  {
    name: "Adjust for condition",
    text: "Price near the top for complete, clean items in demand, and near the bottom for wear, missing parts or slow local markets.",
  },
];

const FAQ = [
  {
    q: "Is the price exact?",
    a: "No. It is an estimate to start from. Check recent sold listings before you set a final price for anything valuable.",
  },
  {
    q: "What kinds of items work best?",
    a: "Branded items with visible labels or model numbers: electronics, appliances, tools, furniture, bags and collectibles.",
  },
  {
    q: "Can it tell if a luxury item is real?",
    a: "Scanything has a luxury check that flags warning signs, but it is not a certificate. Use a professional service for expensive pieces.",
  },
];

export const Route = createFileRoute("/guides/what-is-it-worth")({
  head: () => ({
    meta: [
      { title: `${TITLE} — Scanything` },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: TITLE,
          description: DESCRIPTION,
          url: URL,
          step: STEPS.map((s) => ({ "@type": "HowToStep", name: s.name, text: s.text })),
        }),
      },
    ],
  }),
  component: WorthGuidePage,
});

function WorthGuidePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="text-sm font-medium text-primary hover:underline">
            ← Back to Scanything
          </Link>
          <span className="text-xs text-muted-foreground">Guide</span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <article>
          <p className="text-xs uppercase tracking-widest text-primary/80">Pricing</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{TITLE}</h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Found something at a thrift store, garage sale or in your attic and wondering what it's
            worth? A price scanner app gives you a quick answer: point your camera at it and get a
            name and an estimated resale range in seconds.
          </p>

          <section className="mt-10 space-y-6">
            <h2 className="text-2xl font-semibold">Find out what it's worth in 4 steps</h2>
            {STEPS.map((s, i) => (
              <div key={s.name}>
                <h3 className="text-lg font-semibold text-primary">
                  {i + 1}. {s.name}
                </h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            ))}
            <Button asChild>
              <Link to="/">Scan an item now <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </section>

          <section className="mt-12 border-y border-border/40 py-8" aria-labelledby="camera-example-title">
            <p className="text-xs font-semibold uppercase text-primary">Worked example</p>
            <h2 id="camera-example-title" className="mt-2 text-2xl font-semibold">
              What is a vintage Polaroid camera worth?
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Imagine finding a Polaroid Sun 660 AF at a thrift store. Here is how to turn an
              initial identification into a sensible resale-price starting point.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              This is an illustrative walkthrough, not a recorded Scanything scan. All dollar
              amounts below are hypothetical USD examples, not current market prices or verified sales.
            </p>

            <figure className="my-6 rounded-lg border border-border/40 bg-card p-5 text-card-foreground">
              <div className="flex items-center gap-3">
                <Camera className="size-8 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs uppercase text-muted-foreground">Illustrative result</p>
                  <h3 className="mt-1 text-lg font-semibold">Polaroid Sun 660 AF</h3>
                  <p className="text-sm text-muted-foreground">Vintage instant camera</p>
                </div>
              </div>
              <dl className="mt-5 grid gap-4 border-t border-border/30 pt-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-muted-foreground">Example resale range</dt>
                  <dd className="mt-1 text-2xl font-semibold text-primary">$40–$75 USD</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Condition still to verify</dt>
                  <dd className="mt-1 font-medium">Untested, light cosmetic wear</dd>
                </div>
              </dl>
              <figcaption className="mt-4 text-xs leading-relaxed text-muted-foreground">
                An estimate is a starting point; identification alone does not confirm that the camera works.
              </figcaption>
            </figure>

            <ol className="space-y-5">
              <li>
                <h3 className="text-lg font-semibold">1. Confirm the model</h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  Check the printed Sun 660 AF name and photograph its labels for Analyze further.
                  A similar-looking camera may have a different resale value.
                </p>
              </li>
              <li>
                <h3 className="text-lg font-semibold">2. Separate appearance from working condition</h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  Inspect the body and film compartment. If you have compatible film, test whether
                  it takes and ejects a photo and whether the flash works. Without a test, describe
                  it as untested rather than working; do not assume the top of the estimate applies.
                </p>
              </li>
              <li>
                <h3 className="text-lg font-semibold">3. Compare sold items before setting a price</h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  Look up recent eBay sold listings for the exact model in your country, matching
                  condition and included accessories. Asking prices alone do not show what buyers paid.
                  If comparable untested cameras had sold for $35–$45, that would be a better reference
                  for this find than a $75 tested example. Those amounts are hypothetical; use the
                  actual sold listings you find.
                </p>
              </li>
            </ol>
            <p className="mt-6 border-l-2 border-primary pl-4 leading-relaxed text-muted-foreground">
              Before buying to flip, subtract your purchase price, selling fees, packing and any
              shipping you pay from the expected sale price. The resale estimate is not your profit.
            </p>
            <Button asChild className="mt-6">
              <Link to="/">Check your own thrift find <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </section>

          <section className="mt-12 space-y-4">
            <h2 className="text-2xl font-semibold">Common questions</h2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold">{f.q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </section>

          <p className="mt-10 text-sm text-muted-foreground">
            Scanything for Android — coming soon to Google Play.
          </p>

          <p className="mt-12 text-sm text-muted-foreground">
            Pricing a whole room or a house clearance? Read the{" "}
            <Link to="/blog/resale-guide" className="text-primary underline">
              full resale guide
            </Link>
            .
          </p>
        </article>
      </main>
    </div>
  );
}
