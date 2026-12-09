/**
 * Outbound link registry served by the /go/<slug> Cloudflare Pages Function.
 *
 * `destination` is the plain, non-commissioned URL. A slug earns only once its
 * `env` variable is set in the Pages project; unset means the plain link is
 * served and earns nothing.
 *
 * Two kinds of programme, so two modes:
 *
 * - "replace" (the default) for programmes that hand you a complete tracking
 *   URL, such as Runpod, Runway and Hailuo. The variable holds that whole URL.
 * - "param" for programmes that work by adding one parameter to any URL on their
 *   own domain, which is how Amazon Associates works. The variable holds just
 *   the value — the tag itself — so one variable covers every link into that
 *   marketplace, including deep links to specific products added later.
 */
type OutboundLink = {
  destination: string;
  env?: string;
  mode?: "replace" | "param";
  /** Query parameter to carry the variable's value. Required by mode "param". */
  param?: string;
};

export const REDIRECT_MAP: Record<string, OutboundLink> = {
  minimax: { destination: "https://hailuoai.video", env: "FYRE_AFF_MINIMAX" },
  kimi: { destination: "https://kimi.moonshot.cn", env: "FYRE_AFF_KIMI" },
  seedance: { destination: "https://fal.ai/models/fal-ai/seedance", env: "FYRE_AFF_SEEDANCE" },
  ideogram: { destination: "https://ideogram.ai", env: "FYRE_AFF_IDEOGRAM" },
  runpod: { destination: "https://www.runpod.io", env: "FYRE_AFF_RUNPOD" },
  "video-higgsfield": { destination: "https://higgsfield.ai/pricing", env: "FYRE_AFF_VIDEO_HIGGSFIELD" },
  "video-runway": { destination: "https://runway.com/pricing", env: "FYRE_AFF_VIDEO_RUNWAY" },
  "video-luma": { destination: "https://lumalabs.ai/pricing", env: "FYRE_AFF_VIDEO_LUMA" },
  "video-pika": { destination: "https://pika.art/pricing?interval=month", env: "FYRE_AFF_VIDEO_PIKA" },
  "amazon-us": { destination: "https://www.amazon.com/s?k=nvidia+rtx+graphics+card", env: "FYRE_AFF_AMAZON_US", mode: "param", param: "tag" },
  "amazon-uk": { destination: "https://www.amazon.co.uk/s?k=nvidia+rtx+graphics+card", env: "FYRE_AFF_AMAZON_UK", mode: "param", param: "tag" },
  "amazon-ca": { destination: "https://www.amazon.ca/s?k=nvidia+rtx+graphics+card", env: "FYRE_AFF_AMAZON_CA", mode: "param", param: "tag" },
  "amazon-us-gpu-8gb": { destination: "https://www.amazon.com/s?k=rtx+graphics+card+8gb", env: "FYRE_AFF_AMAZON_US", mode: "param", param: "tag" },
  "amazon-us-gpu-12gb": { destination: "https://www.amazon.com/s?k=rtx+graphics+card+12gb", env: "FYRE_AFF_AMAZON_US", mode: "param", param: "tag" },
  "amazon-us-gpu-16gb": { destination: "https://www.amazon.com/s?k=rtx+graphics+card+16gb", env: "FYRE_AFF_AMAZON_US", mode: "param", param: "tag" },
  "amazon-us-gpu-24gb": { destination: "https://www.amazon.com/s?k=rtx+graphics+card+24gb", env: "FYRE_AFF_AMAZON_US", mode: "param", param: "tag" },
  "amazon-in-gpu-8gb": { destination: "https://www.amazon.in/s?k=rtx+graphics+card+8gb", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-gpu-12gb": { destination: "https://www.amazon.in/s?k=rtx+graphics+card+12gb", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-gpu-16gb": { destination: "https://www.amazon.in/s?k=rtx+graphics+card+16gb", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-gpu-24gb": { destination: "https://www.amazon.in/s?k=rtx+graphics+card+24gb", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-laptop-6gb": { destination: "https://www.amazon.in/s?k=rtx+4050+laptop", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-laptop-8gb": { destination: "https://www.amazon.in/s?k=rtx+4060+laptop", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-laptop-12gb": { destination: "https://www.amazon.in/s?k=rtx+5070+ti+laptop", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-laptop-16gb": { destination: "https://www.amazon.in/s?k=rtx+5080+laptop", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ram-32gb": { destination: "https://www.amazon.in/s?k=32gb+ddr5+laptop+ram", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ssd-1tb": { destination: "https://www.amazon.in/s?k=1tb+nvme+ssd", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ram-16gb": { destination: "https://www.amazon.in/s?k=16gb+ddr5+laptop+ram", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ram-64gb": { destination: "https://www.amazon.in/s?k=64gb+ddr5+ram+kit", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ram-desktop-32gb": { destination: "https://www.amazon.in/s?k=32gb+ddr5+desktop+ram", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-egpu": { destination: "https://www.amazon.in/s?k=egpu+enclosure+thunderbolt", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ssd-2tb": { destination: "https://www.amazon.in/s?k=2tb+nvme+ssd", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ac-1t": { destination: "https://www.amazon.in/s?k=1+ton+inverter+split+ac", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ac-15t-5star": { destination: "https://www.amazon.in/s?k=1.5+ton+5+star+inverter+split+ac", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ac-2t": { destination: "https://www.amazon.in/s?k=2+ton+inverter+split+ac", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-inverter-900va": { destination: "https://www.amazon.in/s?k=900va+pure+sine+wave+inverter+combo", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-inverter-1500va": { destination: "https://www.amazon.in/s?k=1500va+pure+sine+wave+inverter+150ah+battery", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ups-router": { destination: "https://www.amazon.in/s?k=mini+ups+for+wifi+router+12v", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ro-uv": { destination: "https://www.amazon.in/s?k=uv+uf+water+purifier+low+tds", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-ro-full": { destination: "https://www.amazon.in/s?k=ro+uv+uf+water+purifier+high+tds", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-geyser-15l": { destination: "https://www.amazon.in/s?k=15+litre+storage+water+heater+8+bar", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-geyser-25l": { destination: "https://www.amazon.in/s?k=25+litre+storage+water+heater+8+bar", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-geyser-instant": { destination: "https://www.amazon.in/s?k=3+litre+instant+water+heater", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-tv-43": { destination: "https://www.amazon.in/s?k=43+inch+4k+smart+tv", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-tv-55": { destination: "https://www.amazon.in/s?k=55+inch+4k+qled+smart+tv", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-tv-65": { destination: "https://www.amazon.in/s?k=65+inch+4k+smart+tv", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-laptop-student": { destination: "https://www.amazon.in/s?k=16gb+ram+512gb+ssd+laptop+under+45000", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-laptop-coding": { destination: "https://www.amazon.in/s?k=16gb+ram+core+i5+ryzen+5+laptop", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-washer-top": { destination: "https://www.amazon.in/s?k=7kg+fully+automatic+top+load+washing+machine", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-washer-front": { destination: "https://www.amazon.in/s?k=7kg+8kg+front+load+washing+machine+inverter", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-air-purifier-std": { destination: "https://www.amazon.in/s?k=true+hepa+h13+air+purifier+bedroom", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-air-purifier-large": { destination: "https://www.amazon.in/s?k=high+cadr+hepa+h13+air+purifier+living+room", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-chair-mesh": { destination: "https://www.amazon.in/s?k=ergonomic+mesh+office+chair+lumbar+support", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-chair-heavy": { destination: "https://www.amazon.in/s?k=heavy+duty+ergonomic+chair+adjustable+armrests", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-mixer-750w": { destination: "https://www.amazon.in/s?k=750+watt+mixer+grinder+copper+motor", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-air-fryer": { destination: "https://www.amazon.in/s?k=5+litre+digital+air+fryer+india", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-gan-65w": { destination: "https://www.amazon.in/s?k=65w+gan+charger+type+c+india", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-powerbank-20k": { destination: "https://www.amazon.in/s?k=20000mah+22.5w+pd+power+bank", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-powerbank-65w": { destination: "https://www.amazon.in/s?k=20000mah+65w+pd+power+bank", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-wifi-ax3000": { destination: "https://www.amazon.in/s?k=ax3000+wifi+6+router+india", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-in-wifi-mesh": { destination: "https://www.amazon.in/s?k=dual+band+mesh+wifi+system+2+pack", env: "FYRE_AFF_AMAZON_IN", mode: "param", param: "tag" },
  "amazon-de": { destination: "https://www.amazon.de/s?k=nvidia+rtx+grafikkarte", env: "FYRE_AFF_AMAZON_DE", mode: "param", param: "tag" },
};

function lookup(slug: string): OutboundLink | undefined {
  const key = slug.toLowerCase();
  return Object.prototype.hasOwnProperty.call(REDIRECT_MAP, key) ? REDIRECT_MAP[key] : undefined;
}

/**
 * Adds or replaces one query parameter, leaving an existing query string and
 * fragment intact. An unparseable destination is returned untouched rather than
 * producing a broken link.
 */
function withParam(destination: string, param: string, value: string): string {
  try {
    const url = new URL(destination);
    url.searchParams.set(param, value);
    return url.toString();
  } catch {
    return destination;
  }
}

/**
 * Resolves a slug against an explicit environment bag. Workers expose bindings
 * on the request context rather than on `process`, so the caller supplies them.
 */
export function resolveRedirect(
  slug: string,
  env: Record<string, string | undefined> = {}
): string | undefined {
  const link = lookup(slug);
  if (!link) return undefined;

  const raw = link.env ? env[link.env] : undefined;
  const value = typeof raw === "string" ? raw.trim() : "";
  if (!value) return link.destination;

  if (link.mode === "param") {
    // Without a parameter name there is nothing to attach the value to, and
    // treating a bare tag as a URL would send readers somewhere unintended.
    return link.param ? withParam(link.destination, link.param, value) : link.destination;
  }
  return value;
}

/** Node-side convenience used by the content checks. */
export function getRedirectUrl(slug: string): string | undefined {
  const env = typeof process === "undefined" ? {} : process.env;
  return resolveRedirect(slug, env as Record<string, string | undefined>);
}
