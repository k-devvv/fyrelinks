import Link from "next/link";
import BuyHubDirectory from "@/components/BuyHubDirectory";
import JsonLd, { generateBreadcrumbSchema } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/editorial";

const route = "/buy";

export const metadata = pageMetadata(
  "India Buying Matchers & Spec Calculators",
  "12 interactive spec and budget matchers for India—AC tonnage, home inverters, RO purifiers, geysers, 4K TVs, laptops, chairs, and Wi-Fi mesh.",
  route
);

export default function BuyIndexPage() {
  return (
    <div className="wrap planner-page">
      <JsonLd
        data={generateBreadcrumbSchema([
          { name: "Home", url: SITE_URL },
          { name: "Buying Matchers", url: `${SITE_URL}${route}` },
        ])}
      />
      <nav className="breadcrumbs flex-wrap" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span aria-current="page">Buying Matchers</span>
      </nav>

      <header className="planner-intro">
        <span className="eyebrow">INDIA BUYING HUB</span>
        <h1>
          Match the right spec <span>before you buy.</span>
        </h1>
        <p>
          Pick a category below to size tonnage, wattage, capacity, or screen
          size for Indian conditions—then check live prices directly on Amazon
          India.
        </p>
      </header>

      <BuyHubDirectory />

      <p className="planner-related">
        Looking for local AI hardware?{" "}
        <Link href="/buy/laptop-finder">Laptop spec matcher ↗</Link> ·{" "}
        <Link href="/hardware/vram-calculator">VRAM calculator ↗</Link> ·{" "}
        <Link href="/hardware/best-laptop-for-ai-india">
          Best laptop for AI in India ↗
        </Link>{" "}
        · <Link href="/affiliate-disclosure">Affiliate disclosure</Link>
      </p>
    </div>
  );
}
