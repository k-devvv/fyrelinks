import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_URL } from "@/lib/editorial";

export const viewport: Viewport = {
  themeColor: "#080B11",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FyreLinkz v2",
    template: "%s | FyreLinkz",
  },
  description: "Something new is building.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/symbol.svg" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#080B11] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
