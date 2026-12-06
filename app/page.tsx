import type { Metadata } from "next";
import { ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "FyreLinkz Data Foundry — Pre-Vetted B2B Lead Lists",
  description:
    "Pre-vetted, highly qualified B2B lead lists for performance marketers and agencies. Verified ad spend and broken tracking pixels.",
};

interface LeadProduct {
  id: string;
  title: string;
  description: string;
  price: string;
  badge: string;
  razorpayUrl: string;
  highlights: string[];
}

const PRODUCTS: LeadProduct[] = [
  {
    id: "bengaluru-salons-clinics-nov-2026",
    title: "Bengaluru Premium Salons & Clinics (Nov 2026)",
    description:
      "30 verified businesses spending on Google Ads with missing Meta Pixels.",
    price: "₹1,500",
    badge: "Active Drop · Instant CSV",
    razorpayUrl: "https://rzp.io/l/placeholder",
    highlights: [
      "30 active Google Ads spenders audited manually",
      "Confirmed missing or broken Meta Pixel",
      "Decision-maker domain, city & ad transparency proof",
    ],
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white">
      {/* Top Bar */}
      <header className="border-b border-zinc-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-500" />
            <span className="text-sm font-bold tracking-wider uppercase text-white">
              FyreLinkz Data Foundry
            </span>
          </div>
          <span className="rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs font-medium text-zinc-400">
            Zero-Fluff B2B Lead Drops
          </span>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-28">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-blue-400">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verified Ad Spend &amp; Pixel Audits
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Stop Prospecting. Start Closing.
          </h1>

          <p className="text-base leading-relaxed text-zinc-400 sm:text-xl">
            Pre-vetted, highly qualified B2B lead lists for performance
            marketers and agencies. We verify ad spend and broken tracking
            pixels so you don&apos;t have to.
          </p>
        </div>
      </section>

      {/* Product Grid */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-8 flex items-center justify-between border-b border-zinc-900 pb-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-300">
            Available Lead Lists
          </h2>
          <span className="text-xs font-medium text-zinc-500">
            {PRODUCTS.length} Active Drop
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-blue-500/50"
            >
              <div className="space-y-4">
                <span className="inline-block rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                  {product.badge}
                </span>

                <h3 className="text-xl font-bold leading-snug text-white">
                  {product.title}
                </h3>

                <p className="text-sm leading-relaxed text-zinc-400">
                  {product.description}
                </p>

                <ul className="space-y-2 border-t border-zinc-900 pt-4 text-xs text-zinc-300">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-zinc-900 pt-5">
                <div className="mb-4 flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    One-time price
                  </span>
                  <span className="text-3xl font-extrabold tracking-tight text-white">
                    {product.price}
                  </span>
                </div>

                <a
                  href={product.razorpayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  Buy Now (Razorpay)
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
