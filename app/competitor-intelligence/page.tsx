import Link from "next/link";
import CompetitorIntelDashboard from "@/components/CompetitorIntelDashboard";
import JsonLd, { generateBreadcrumbSchema } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/editorial";

const route = "/competitor-intelligence";

export const metadata = pageMetadata(
  "Competitor Intelligence & Ad Performance Dashboard",
  "Static local-to-cloud dashboard comparing competitor active ad volume and earliest campaign run dates from your daily local scrape.",
  route
);

export default function CompetitorIntelligencePage() {
  return (
    <div className="wrap planner-page">
      <JsonLd
        data={generateBreadcrumbSchema([
          { name: "Home", url: SITE_URL },
          {
            name: "Competitor Intelligence",
            url: `${SITE_URL}${route}`,
          },
        ])}
      />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span aria-current="page">Competitor Intelligence</span>
      </nav>

      <header className="planner-intro">
        <span className="eyebrow">COMPETITOR INTELLIGENCE</span>
        <h1>
          Ad Performance <span>Dashboard</span>
        </h1>
        <p>
          Visualizing active Google Ads volume and campaign longevity from{" "}
          <code>data.json</code>—updated automatically via your local-to-cloud
          pipeline with zero runtime API calls.
        </p>
      </header>

      <CompetitorIntelDashboard />
    </div>
  );
}
