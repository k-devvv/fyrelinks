import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { TUK_TUK_LOGO } from "@/components/tuk-tuk-logo";
import { GAMES, gamePath } from "@/lib/games";
import { SITE_URL } from "@/lib/editorial";
import { pageMetadata } from "@/lib/metadata";

const [featured, ...more] = GAMES;
const shots = `/games/${featured.slug}`;

export const metadata = {
  ...pageMetadata("Free browser games", featured.description, "/", `${shots}/cover.jpg`, "A yellow tuk-tuk racing above a festival city full of kites"),
  title: { absolute: "FyreLinkz: free browser games. Play Tuk Tuk Sky" }
};

// Games are separate full-screen pages, so these are plain links, not client-side navigation.
export default function Home() {
  return <div className="play-home">
    <JsonLd data={[{
      "@context": "https://schema.org", "@type": "VideoGame", name: featured.name, description: featured.description,
      url: SITE_URL + gamePath(featured), image: `${SITE_URL}${shots}/cover.jpg`, genre: featured.genre,
      gamePlatform: "Web browser", operatingSystem: "Any", applicationCategory: "GameApplication",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" }, publisher: { "@id": SITE_URL + "/#organization" }
    }]} />
    <section className="play-hero">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={`${shots}/hero-tall.webp`} />
        <img src={`${shots}/hero-wide.webp`} width={1490} height={838} alt="" fetchPriority="high" />
      </picture>
      <div className="wrap play-hero-copy">
        <h1><span className="sr-name">{featured.name}</span><span aria-hidden="true" dangerouslySetInnerHTML={{ __html: TUK_TUK_LOGO }} /></h1>
        <p>{featured.line}</p>
        <a className="play-button" href={gamePath(featured)}>Play free</a>
        <small>No download, no sign-up</small>
      </div>
    </section>

    <section className="wrap play-about" aria-labelledby="duel">
      <img src={`${shots}/duel.webp`} width={1200} height={675} alt="A rival spins out beside the yellow tuk-tuk after their kite is cut" loading="lazy" />
      <div>
        <h2 id="duel">Kai po che!</h2>
        <p>Get close to a rival and send your kite in. Strike as the ring closes and their string snaps: they spin out, you get a burst of speed.</p>
        <p>There is a new track every day. Beat it, then send a friend the link and they race against your ghost.</p>
        <dl>
          <div><dt>Drive</dt><dd>Arrow keys or WASD</dd></div>
          <div><dt>Boost</dt><dd>Space</dd></div>
          <div><dt>Cut a kite</dt><dd>E</dd></div>
          <div><dt>On a phone</dt><dd>Buttons on screen</dd></div>
        </dl>
        <a className="play-button small" href={gamePath(featured)}>Race today’s track</a>
      </div>
    </section>

    {more.length > 0 && <section className="wrap play-more" aria-labelledby="more"><h2 id="more">More games</h2><div>
      {more.map(game => <a key={game.slug} href={gamePath(game)}><img src={`/games/${game.slug}/cover.jpg`} width={1200} height={750} alt="" loading="lazy" /><strong>{game.name}</strong><span>{game.line}</span></a>)}
    </div></section>}

    <p className="wrap play-guides">Looking for our guides? They are still here: <Link href="/buy">buying guides</Link>, <Link href="/hardware">AI hardware</Link>, <Link href="/workflow">ComfyUI</Link> and <Link href="/news">news</Link>.</p>
  </div>;
}
