import type { MetadataRoute } from "next";
import { LISTED as POSTS, CATEGORIES as ALL_CATEGORIES } from "@/lib/posts";
import { BUY_GUIDES } from "@/lib/buy-guides";

// Finance is outside the site's focus and is noindexed, so it is left out of the sitemap.
const CATEGORIES = ALL_CATEGORIES.filter(c => c.slug !== "finance");
import { SITE_URL, articlePath } from "@/lib/editorial";
import { GAMES, gamePath } from "@/lib/games";

import { newsPageCount, newsPagePath } from "@/lib/news-pagination";

function latestUpdate(posts: typeof POSTS) {
  return posts.reduce((latest, post) => post.updatedAt > latest ? post.updatedAt : latest, "");
}

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticUrls = ["buy", ...BUY_GUIDES.map(g => `buy/${g.slug}`), "research", "about", "contact", "privacy", "terms", "affiliate-disclosure", "ai-workstation-build-spec", "rss", "ai-video-models", "hardware/ai-workstation-planner", "hardware/vram-calculator", "hardware/best-gpu-for-local-ai", "hardware/best-laptop-for-ai-india", "hardware/shop"];
  const homeLastModified = latestUpdate(POSTS);
  return [
    {
      url: SITE_URL,
      ...(homeLastModified ? { lastModified: new Date(homeLastModified) } : {})
    },
    ...GAMES.map(game => ({ url: SITE_URL + gamePath(game) })),
    ...staticUrls.map(path => ({
      url: SITE_URL + "/" + path,

    })),
    ...CATEGORIES.map(category => {
      // Reading paths and Finance hub content were substantially revised on this date.
      const lastModified = [latestUpdate(POSTS.filter(post => post.category === category.slug)), "2026-10-17"].sort().pop()!;
      return {
        url: SITE_URL + "/" + category.slug,
        ...(lastModified ? { lastModified: new Date(lastModified) } : {})
      };
    }),
    ...Array.from({ length: newsPageCount(POSTS.filter(p => p.category === "news").length) - 1 }, (_, i) => ({ url: SITE_URL + newsPagePath(i + 2) })),
    ...POSTS.map(post => ({
      url: SITE_URL + articlePath(post),
      lastModified: new Date(post.updatedAt)
    }))
  ];
}
