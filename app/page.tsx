import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BuyHubDirectory from "@/components/BuyHubDirectory";
import AdSlot from "@/components/AdSlot";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "India Buying Matchers, Hardware Tools & Practical Guides",
  "Interactive spec and budget matchers for India—AC tonnage, home inverters, RO purifiers, geysers, 4K TVs, laptops, chairs, and local AI hardware.",
  "/"
);

const HARDWARE_TOOLS = [
  {
    title: "Best Laptop for Local AI (India)",
    href: "/hardware/best-laptop-for-ai-india",
    note: "Compare RTX 4050/4060/5070 Ti laptops by ₹ budget and VRAM.",
  },
  {
    title: "LLM VRAM Calculator",
    href: "/hardware/vram-calculator",
    note: "Check whether Llama, Qwen, or Gemma fits your graphics card.",
  },
  {
    title: "AI Workstation Planner",
    href: "/hardware/ai-workstation-planner",
    note: "Size desktop GPUs, RAM, and power across India & US budgets.",
  },
  {
    title: "Best GPU for Local AI",
    href: "/hardware/best-gpu-for-local-ai",
    note: "8GB vs 12GB vs 16GB vs 24GB VRAM tier guide.",
  },
];

export default function Home() {
  return (
    <div className="wrap fx-home">
      <header className="fx-hero-head">
        <div>
          <span className="eyebrow">INDIA BUYING HUB · AMAZON.IN</span>
          <h1>
            Match the exact spec <em>before you buy</em>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)] sm:text-base">
            Skip generic &ldquo;Top 10&rdquo; spam. Pick a category, enter your
            room size, load, or budget, and jump straight to verified specs on
            Amazon India.
          </p>
        </div>
        <Link href="/buy" className="fx-more shrink-0 whitespace-nowrap">
          All 12 matchers <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </header>

      <BuyHubDirectory />

      <div className="fx-band mt-8">
        <section
          className="fx-panel fx-latest"
          aria-labelledby="hardware-tools-heading"
        >
          <h2 id="hardware-tools-heading">AI &amp; PC hardware tools</h2>
          <ol>
            {HARDWARE_TOOLS.map((tool) => (
              <li key={tool.href}>
                <Link href={tool.href}>{tool.title}</Link>
                <span className="block text-xs text-[var(--muted)]">
                  {tool.note}
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold">
            <Link href="/hardware" className="fx-more">
              Hardware guides <ArrowRight size={13} aria-hidden="true" />
            </Link>
            <Link href="/workflow" className="fx-more">
              ComfyUI &amp; workflows <ArrowRight size={13} aria-hidden="true" />
            </Link>
            <Link href="/create" className="fx-more">
              AI video &amp; images <ArrowRight size={13} aria-hidden="true" />
            </Link>
            <Link href="/news" className="fx-more">
              News <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <aside className="fx-rail" aria-label="Sponsorship and disclosures">
          <section
            className="fx-panel fx-research"
            aria-labelledby="transparency-heading"
          >
            <span className="eyebrow">HOW LINKS WORK</span>
            <h2 id="transparency-heading">No fake prices or scraped ratings</h2>
            <p>
              We never guess or cache stale Amazon prices. Every recommendation
              shows the exact spec to verify and links directly to live results
              on Amazon.in.
            </p>
            <Link
              href="/affiliate-disclosure"
              className="fx-research-link inline-flex items-center gap-1.5"
            >
              Read affiliate disclosure <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </section>
          <AdSlot placement="sidebar" />
        </aside>
      </div>
    </div>
  );
}
