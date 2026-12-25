// Shared leaderboard for Toofan: a small Cloudflare Worker with a D1 database.
// It answers at www.fyrelinkz.com/api/toofan (a route, see wrangler.toml).
// GET /  lists the best rounds. POST /start hands out a signed round ticket.
// POST /score takes the ticket back with the result. No IP address is stored.
const DAY = 864e5, INDIA = 198e5, LATE = 9e6, CAP = 150000, KEEP = 50, SHOW = 10;
const enc = new TextEncoder(), dayOf = t => Math.floor((t + INDIA) / DAY);
const say = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const bytes = h => new Uint8Array((h.match(/../g) || []).map(x => parseInt(x, 16)));

let secret, cache;
const key = async db => secret ??= await crypto.subtle.importKey("raw", bytes((await db.prepare("SELECT v FROM meta WHERE k = 'key'").first()).v), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

const BAD = /fuck|bitch|cunt|nigg|nazi|hitler|porn|penis|vagina|whore|slut|chutiya|chutia|madarc|bhench|behench|bhosd|gandu|thevidi|pundai|koothi/, WORD = /^(shit\p{L}*|fags?|faggot|rape[drs]?|rapist|dick|cock|randi|lund|lauda|loda|punda|sunni|otha|baadu)$/u;
export function cleanName(v) {
  if (typeof v !== "string") return null;
  const n = v.normalize("NFKC").replace(/\s+/g, " ").trim();
  if ([...n].length > 14 || !/^[\p{L}\p{M}\p{N} _-]{2,}$/u.test(n) || !/[\p{L}]/u.test(n)) return null;
  if ((n.match(/\p{N}/gu) || []).length > 5) return null; // no phone numbers
  const plain = t => t.toLowerCase().replace(/[013457]/g, c => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t" })[c]), flat = plain(n).replace(/[^\p{L}]/gu, "");
  return BAD.test(flat) || BAD.test(flat.replace(/(.)\1+/g, "$1")) || plain(n).split(/[^\p{L}]+/u).concat(flat).some(w => WORD.test(w)) ? null : n;
}

// one line per driver: their best round
const tidy = rows => { const seen = new Set(), out = []; for (const r of rows) { const k = r.name.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push({ n: r.name, c: r.car, s: r.score, g: r.gap }); } } return out; };
async function lists(db, now, fresh) {
  const day = dayOf(now);
  if (!fresh && cache && cache.day === day && now - cache.at < 20000) return cache;
  const [a, b] = await db.batch([
    db.prepare("SELECT name, car, score, gap FROM scores WHERE day = ? ORDER BY score DESC LIMIT ?").bind(day, KEEP),
    db.prepare("SELECT name, car, score, gap FROM scores ORDER BY score DESC LIMIT ?").bind(KEEP),
  ]);
  return cache = { at: now, day, today: a.results, all: b.results };
}
const board = l => ({ today: tidy(l.today).slice(0, SHOW), all: tidy(l.all).slice(0, SHOW) });

export default {
  async fetch(req, env) {
    const now = Date.now(), at = new URL(req.url).pathname.replace(/^\/api\/toofan(?=\/|$)/, "") || "/";
    try {
      if (req.method === "GET" && at === "/") return say(board(await lists(env.DB, now)));
      if (req.method !== "POST" || (at !== "/start" && at !== "/score")) return say({ e: "none" }, 404);
      if (req.headers.get("Origin") !== (env.SITE || "https://www.fyrelinkz.com")) return say({ e: "origin" }, 403);
      if (at === "/start") {
        const body = `${crypto.randomUUID()}.${now}`;
        return say({ t: `${body}.${hex(await crypto.subtle.sign("HMAC", await key(env.DB), enc.encode(body)))}` });
      }
      const raw = await req.text(); if (raw.length > 600) return say({ e: "size" }, 413);
      let d; try { d = JSON.parse(raw); } catch { return say({ e: "form" }, 400); }
      const m = /^([0-9a-f-]{36})\.(\d{13})\.([0-9a-f]{64})$/.exec(typeof d?.t === "string" ? d.t : "");
      if (!m || !await crypto.subtle.verify("HMAC", await key(env.DB), bytes(m[3]), enc.encode(`${m[1]}.${m[2]}`))) return say({ e: "ticket" }, 403);
      // a round lasts three minutes, so nothing real comes back sooner
      const age = now - +m[2]; if (age < +(env.MIN_ROUND || 175000)) return say({ e: "early" }, 403); if (age > LATE) return say({ e: "late" }, 403);
      const name = cleanName(d.name); if (!name) return say({ e: "name" }, 422);
      if (!Number.isInteger(d.score) || d.score < 1 || d.score > CAP || !Number.isInteger(d.car) || d.car < 0 || d.car > 11 || typeof d.gap !== "number" || !(d.gap >= 0 && d.gap <= 999)) return say({ e: "score" }, 422);
      let l = await lists(env.DB, now, true);
      const fits = r => r.length < KEEP || d.score > r[r.length - 1].score, day = dayOf(now);
      if (fits(l.today) || fits(l.all)) {
        const r = await env.DB.prepare("INSERT INTO scores VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING").bind(m[1], day, name, d.car, d.score, Math.round(d.gap * 10) / 10, now).run();
        if (!r.meta.changes) return say({ e: "used" }, 409);
        l = await lists(env.DB, now, true);
        if (Math.random() < .02 && l.all.length === KEEP) await env.DB.prepare("DELETE FROM scores WHERE day < ? AND score < ?").bind(day - 7, l.all[KEEP - 1].score).run();
      }
      const i = tidy(l.today).findIndex(r => r.n.toLowerCase() === name.toLowerCase());
      return say({ ok: 1, name, rank: i + 1, ...board(l) });
    } catch (e) { console.error(e?.message); return say({ e: "down" }, 503); }
  },
};
