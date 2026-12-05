import CompetitorIntelDashboard from "@/components/CompetitorIntelDashboard";
import AdSlot from "@/components/AdSlot";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Competitor Ads & SEO Intelligence | FyreLinkz",
  "Analyze competitor Google Ads Transparency volume, earliest campaign run dates, and SEO intelligence from a fast, zero-API local-to-cloud snapshot.",
  "/"
);

export default function Home() {
  return (
    <div className="wrap fx-home">
      <CompetitorIntelDashboard />
      <aside className="my-6" aria-label="Advertisement">
        <AdSlot placement="sidebar" />
      </aside>
    </div>
  );
}
