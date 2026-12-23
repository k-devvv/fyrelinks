import Link from "next/link";
import Brand from "./Brand";
import { GAMES, gamePath } from "@/lib/games";
export default function Footer() {
  return <footer className="site-footer"><div className="wrap footer-top"><div><Brand /><p>Free games that open straight in your browser.</p></div><div className="footer-links"><div><span className="eyebrow">Games</span>{GAMES.map(g => <a key={g.slug} href={gamePath(g)}>{g.name}</a>)}</div><div><span className="eyebrow">Guides</span><Link href="/buy">Buying guides for India</Link><Link href="/hardware">Local AI &amp; hardware</Link><Link href="/workflow">ComfyUI &amp; workflows</Link><Link href="/create">AI video &amp; images</Link><Link href="/ai-video-models">Video model directory</Link><Link href="/news">News</Link></div><div><span className="eyebrow">FyreLinkz</span><Link href="/about">About</Link><Link href="/contact">Contact &amp; corrections</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/affiliate-disclosure">Affiliate disclosure</Link></div></div></div><div className="wrap footer-bottom"><span>© 2026 FyreLinkz</span><a href="#main-content">Back to top ↑</a></div></footer>;
}
