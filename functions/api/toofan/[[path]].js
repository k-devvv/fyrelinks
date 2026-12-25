// Passes Toofan's scores to the scoreboard Worker (scoreboard/), so the game
// only ever talks to this site. If the scoreboard is down or over its free
// daily limit, the game says so and keeps the player's own best rounds.
import { SCORES } from "../../../lib/scoreboard";
const no = (e, status) => new Response(JSON.stringify({ e }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function onRequest({ request, params, env }) {
  const path = [].concat(params.path || []).join("/"), post = request.method === "POST";
  if (!((request.method === "GET" && path === "") || (post && (path === "start" || path === "score")))) return no("none", 404);
  const from = env?.TOOFAN_SCORES || SCORES;
  if (!from) return no("down", 503);
  if (post && request.headers.get("Origin") !== new URL(request.url).origin) return no("origin", 403);
  const body = post ? await request.text() : undefined;
  if (body && body.length > 600) return no("size", 413);
  try {
    const r = await fetch(`${from}/${path}`, { method: request.method, body, headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(6000) });
    if (!(r.headers.get("Content-Type") || "").includes("json")) return no("down", 503);
    return new Response(r.body, { status: r.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch { return no("down", 503); }
}
