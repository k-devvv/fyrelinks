import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./tech-theme.css";
import "./studio.css";
import "./growth.css";
import "./theme.css";
import "./polish.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdSlot from "@/components/AdSlot";
import Analytics from "@/components/Analytics";
import ScrollReveal from "@/components/ScrollReveal";
import PointerAccent from "@/components/PointerAccent";
import JsonLd from "@/components/JsonLd";
import { LISTED as POSTS } from "@/lib/posts";
import { BUY_GUIDES } from "@/lib/buy-guides";
import { SITE_URL, articlePath } from "@/lib/editorial";
export const viewport: Viewport = {
  themeColor: "#f6f5f1",
  width: "device-width",
  initialScale: 1
};
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FyreLinkz — India Buying Matchers, Hardware Tools & Practical Guides",
    template: "%s | FyreLinkz"
  },
  description: "Interactive buying calculators and spec matchers for India—home appliances, WFH setups, laptops, and practical AI hardware guides.",
  other: {
    "6a97888e-site-verification": "14aa077fca096a80e9aa0512a4ef46c2",
    "google-adsense-account": "ca-pub-4320075533804392"
  },
  alternates: {
    canonical: SITE_URL,
    types: {
      "application/rss+xml": SITE_URL + "/feed.xml"
    }
  },
  openGraph: {
    title: "FyreLinkz — India Buying Matchers, Hardware Tools & Practical Guides",
    description: "Interactive buying calculators and spec matchers for India—home appliances, WFH setups, laptops, and practical AI hardware guides.",
    type: "website",
    locale: "en_US",
    siteName: "FyreLinkz",
    url: SITE_URL,
    images: [{
      url: "/art/cover.png",
      width: 1200,
      height: 750,
      alt: "FyreLinkz cover artwork with the words “Less noise. More making.” and an orange play symbol."
    }]
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/symbol.svg" }]
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: "/art/cover.png", alt: "FyreLinkz cover artwork with the words “Less noise. More making.” and an orange play symbol." }]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  }
};
export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: `(()=>{try{const t=localStorage.getItem('fyrelinkz-theme');const d=window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=t==='light'||t==='dark'?t:d?'dark':'light'}catch{}})()` }} /></head><body><a href="#main-content" className="skip-link">Skip to content</a><PointerAccent /><JsonLd data={[{
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": SITE_URL + "/#organization",
        name: "FyreLinkz",
        url: SITE_URL,
        logo: SITE_URL + "/brand/symbol.svg",
        publishingPrinciples: SITE_URL + "/about"
      }, {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": SITE_URL + "/#website",
        name: "FyreLinkz",
        url: SITE_URL,
        publisher: {
          "@id": SITE_URL + "/#organization"
        }
      }]} /><Navbar records={[{title:"India Buying Hub (12 Matchers)",href:"/buy",topic:"Buying Hub",description:"AC inverter RO purifier geyser TV laptop chair router India"}, ...BUY_GUIDES.map(g => ({
        title: g.title,
        href: `/buy/${g.slug}`,
        topic: g.group,
        description: g.summary
      })), {title:"AI video model directory",href:"/ai-video-models",topic:"Models",description:"Kling Seedance Sora Veo Hailuo Ray Pika model pricing"}, ...POSTS.map(p => ({
        title: p.title,
        href: articlePath(p),
        topic: p.topic,
        description: p.metaDescription
      }))]} /><main id="main-content" tabIndex={-1}>{children}<div className="wrap"><AdSlot placement="home" /></div></main><Footer /><Analytics /><ScrollReveal /></body></html>;
}
