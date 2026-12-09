import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BuyMatcher from "@/components/BuyMatcher";
import AdSlot from "@/components/AdSlot";
import JsonLd, { generateBreadcrumbSchema } from "@/components/JsonLd";
import { BUY_GUIDES, getBuyGuide } from "@/lib/buy-guides";
import { SITE_URL, faqPageSchema, sectionId } from "@/lib/editorial";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return BUY_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getBuyGuide(slug);
  if (!guide) return {};
  return pageMetadata(guide.title, guide.summary, `/buy/${guide.slug}`);
}

export default async function BuyGuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getBuyGuide(slug);
  if (!guide) notFound();

  const url = `${SITE_URL}/buy/${guide.slug}`;
  const faqSchema = faqPageSchema(guide.faqs);
  const siblingGuides = BUY_GUIDES.filter((g) => g.slug !== guide.slug).slice(
    0,
    4
  );

  return (
    <div className="wrap planner-page">
      <JsonLd
        data={[
          generateBreadcrumbSchema([
            { name: "Home", url: SITE_URL },
            { name: "Buying Matchers", url: `${SITE_URL}/buy` },
            { name: guide.shortTitle, url },
          ]),
          ...(faqSchema ? [faqSchema] : []),
        ]}
      />

      <nav className="breadcrumbs flex-wrap" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/buy">Buying Matchers</Link>
        <span>/</span>
        <span aria-current="page">{guide.shortTitle}</span>
      </nav>

      <header className="planner-intro">
        <span className="eyebrow">{guide.group.toUpperCase()}</span>
        <h1>{guide.title}</h1>
        <p>{guide.summary}</p>
      </header>

      <figure className="article-figure my-6">
        <img
          src={`/art/buy/${guide.slug}.svg`}
          alt={`${guide.title} sizing schematic diagram`}
          width={1200}
          height={750}
          className="h-auto w-full rounded-2xl border border-[var(--line)]"
        />
      </figure>

      <BuyMatcher key={guide.slug} slug={guide.slug} />

      {guide.slug === "laptop-finder" && (
        <aside
          className="my-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"
          aria-label="Local AI laptop resources"
        >
          <span className="eyebrow">DEEP-DIVE AI HARDWARE</span>
          <h2 className="mt-1 text-base font-bold text-[var(--ink)]">
            Buying specifically for local LLMs, Ollama, or ComfyUI?
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Compare exact VRAM tiers and India RTX 4050/4060/5070 Ti model picks before ordering.
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-[var(--accent)]">
            <Link
              href="/hardware/best-laptop-for-ai-india"
              className="hover:underline"
            >
              Best Laptop for Local AI in India ↗
            </Link>
            <Link
              href="/hardware/vram-calculator"
              className="hover:underline"
            >
              LLM VRAM Calculator ↗
            </Link>
          </div>
        </aside>
      )}

      <AdSlot placement="article" />

      <section
        className="planner-methodology"
        aria-labelledby="mistakes-heading"
      >
        <h2 id="mistakes-heading">Common mistakes to avoid in India</h2>
        <ul className="list-disc space-y-2 pl-5">
          {guide.avoidMistakes.map((mistake) => (
            <li key={mistake}>{mistake}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-[var(--muted)]">
          Links to Amazon.in use our affiliate tag if configured; we do not
          display scraped or hardcoded Amazon prices.{" "}
          <Link href="/affiliate-disclosure" className="underline">
            How our links work
          </Link>
          .
        </p>
      </section>

      <section className="planner-faq" aria-labelledby="buy-faq-heading">
        <h2 id="buy-faq-heading">Frequently asked questions</h2>
        {guide.faqs.map((faq) => (
          <details id={`faq-${sectionId(faq.question)}`} key={faq.question}>
            <summary>{faq.question}</summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </section>

      <p className="planner-related">
        More matchers:{" "}
        {siblingGuides.map((g, idx) => (
          <span key={g.slug}>
            {idx > 0 && " · "}
            <Link href={`/buy/${g.slug}`}>{g.shortTitle} ↗</Link>
          </span>
        ))}
      </p>
    </div>
  );
}
