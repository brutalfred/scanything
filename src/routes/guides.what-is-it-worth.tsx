import { createFileRoute, Link } from "@tanstack/react-router";

const URL = "https://scanything.app/guides/what-is-it-worth";
const TITLE = "What Is It Worth? How to Value an Item With an App";
const DESCRIPTION =
  "A short guide to finding out what an item is worth with a price scanner app: scan it, check the resale range, then adjust for condition.";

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
            <Link
              to="/"
              className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Scan an item now
            </Link>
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
