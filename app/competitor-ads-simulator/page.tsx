import Link from "next/link";
import CompetitorAdsSimulator from "@/components/CompetitorAdsSimulator";
import JsonLd, { generateBreadcrumbSchema } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/editorial";

const route = "/competitor-ads-simulator";

export const metadata = pageMetadata(
  "Competitor Ads Transparency & SERP Comparison Simulator",
  "Compare your Google Ads copy side-by-side against a competitor in a zero-backend, local-first SERP simulator with live 30/90 character limit checks.",
  route
);

export default function CompetitorAdsSimulatorPage() {
  return (
    <div className="wrap planner-page">
      <JsonLd
        data={generateBreadcrumbSchema([
          { name: "Home", url: SITE_URL },
          {
            name: "Competitor Ads Simulator",
            url: `${SITE_URL}${route}`,
          },
        ])}
      />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span aria-current="page">Competitor Ads Simulator</span>
      </nav>

      <header className="planner-intro">
        <span className="eyebrow">LOCAL MARKETING TOOL</span>
        <h1>
          Competitor Ads <span>SERP Comparison</span>
        </h1>
        <p>
          Draft and compare your Google Search ad copy against a competitor
          side-by-side. Runs 100% locally in your browser with zero scraping, no
          logins, and instant 30-character headline and 90-character description
          warnings.
        </p>
      </header>

      <CompetitorAdsSimulator />

      <section
        className="planner-methodology"
        aria-labelledby="ads-sim-method-heading"
      >
        <h2 id="ads-sim-method-heading">How this simulator works</h2>
        <p>
          <strong>Zero-backend &amp; private:</strong> Everything runs locally
          in your browser and auto-saves to your device&apos;s{" "}
          <code>localStorage</code>. No ad copy or competitor notes are sent to
          any server.
        </p>
        <p>
          <strong>Character limits:</strong> Google Responsive Search Ads allow
          up to <strong>30 characters</strong> per headline and{" "}
          <strong>90 characters</strong> per description. Fields that exceed
          these limits are flagged immediately so you can tighten your copy
          before launching a campaign.
        </p>
      </section>
    </div>
  );
}
