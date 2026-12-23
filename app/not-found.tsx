import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };
export default function NotFound() {
  return <div className="wrap not-found" data-no-ads=""><span className="eyebrow">404</span><h1>This kite got cut</h1><p>There is no page at this address.</p><Link href="/" className="button-dark">Back to the games</Link></div>;
}
