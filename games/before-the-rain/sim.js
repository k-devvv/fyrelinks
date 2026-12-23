// The island, the jeep and the rescue. No graphics here, so a bot can drive it.
export const DT = 1 / 60, N = 257, CELL = 2.5, HALF = (N - 1) * CELL / 2, STORM = 345, SEATS = 3;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const fbm = (x, y, o = 4) => { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); n += a; a *= 0.5; x = x * 2.03 + 17; y = y * 2.03 - 9; } return s / n; };
export const rng = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Roads: a loop round the hill, and a spur to each place.
const LOOP = [[8, 158], [62, 150], [118, 118], [146, 58], [138, -18], [112, -84], [58, -136], [-12, -150], [-76, -134], [-128, -84], [-150, -14], [-132, 56], [-92, 108], [-42, 142]];
const SPURS = { boat: [[8, 158], [4, 178], [2, 196], [2, 207]], lighthouse: [[112, -84], [142, -108], [158, -134], [166, -150]], temple: [[-128, -84], [-94, -62], [-72, -34], [-46, -20], [-18, -14]], hut: [[146, 58], [112, 46], [84, 26], [66, 0]], plane: [[-150, -14], [-164, -20], [-176, -24]], camp: [[-12, -150], [-18, -164], [-22, -176]], cove: [[138, -18], [154, -8], [167, 2]], bunker: [[-51, -144], [-47, -125], [-58, -108], [-74, -98], [-86, -89]] };
const curve = (p, closed) => { const out = [], n = p.length, g = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], k = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3); for (let s = 0; s < k; s++) { const t = s / k, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); out.push([f(0), f(1)]); } } if (!closed) out.push(p[n - 1]); return out; };
export const PLACES = { hut: { x: 56, z: -8, r: 13, name: 'the hillside hut' }, temple: { x: -4, z: -8, r: 15, name: 'the temple ruins' }, lighthouse: { x: 174, z: -164, r: 14, name: 'the old lighthouse' }, plane: { x: -187, z: -29, r: 13, name: 'the crashed plane' }, camp: { x: -25, z: -187, r: 13, name: 'the camp' }, cove: { x: 177, z: 9, r: 12, name: 'the beach shack' }, bunker: { x: -95, z: -80, r: 13, name: 'the bunker', shelter: true } }, BOAT = { x: 2, z: 205 };

const base = (x, z) => {
  const a = Math.atan2(z, x), R = 222 + 34 * (noise(Math.cos(a) * 1.7 + 5, Math.sin(a) * 1.7 + 5) - 0.5) * 2, d = Math.min(Math.hypot(x, z) / R, Math.hypot(x - 168, z + 158) / 62), e = 1 - d;
  if (e < 0) return Math.max(-14, e * 46);
  const hill = 40 * Math.exp(-((x + 22) ** 2 + (z + 34) ** 2) / 7800) + 17 * Math.exp(-((x - 62) ** 2 + (z - 74) ** 2) / 2600) + 15 * Math.exp(-((x + 92) ** 2 + (z - 40) ** 2) / 2200);
  return 2.6 * smooth(0, 0.13, e) + smooth(0.1, 0.42, e) * (hill + 15 * fbm(x / 68 + 3, z / 68) - 3 + 2.2 * fbm(x / 13, z / 13, 2)) + 0.25 * noise(x / 6, z / 6);
};
function roadHeights(p) { let h = p.map(q => Math.max(1.7, base(q[0], q[1]))); for (let k = 0; k < 14; k++) h = h.map((v, i) => (h[Math.max(0, i - 1)] + v * 2 + h[Math.min(h.length - 1, i + 1)]) / 4); return h; }
const loop = curve(LOOP, true); export const ROADS = [{ id: 'loop', p: loop, h: null }];
{ let h = loop.map(q => Math.max(1.7, base(q[0], q[1]))); const n = h.length; for (let k = 0; k < 18; k++) h = h.map((v, i) => (h[(i + n - 1) % n] + v * 2 + h[(i + 1) % n]) / 4); ROADS[0].h = h; }
for (const id in SPURS) { const p = curve(SPURS[id]), h = roadHeights(p), s = p[0]; let b = 1e9, bh = 0; loop.forEach((q, i) => { const d = Math.hypot(q[0] - s[0], q[1] - s[1]); if (d < b) { b = d; bh = ROADS[0].h[i]; } }); for (let i = 0; i < Math.min(9, h.length); i++) h[i] = lerp(bh, h[i], i / 9); ROADS.push({ id, p, h }); }

export const H = new Float32Array(N * N), ROAD = new Float32Array(N * N); // ROAD: metres to the nearest road
{ const rh = new Float32Array(N * N); ROAD.fill(99); const R = 12;
  for (const r of ROADS) r.p.forEach((q, i) => { const ci = Math.round((q[0] + HALF) / CELL), cj = Math.round((q[1] + HALF) / CELL); for (let j = cj - 5; j <= cj + 5; j++) for (let k = ci - 5; k <= ci + 5; k++) { if (j < 0 || k < 0 || j >= N || k >= N) continue; const d = Math.hypot(k * CELL - HALF - q[0], j * CELL - HALF - q[1]); if (d < ROAD[j * N + k] && d < R) { ROAD[j * N + k] = d; rh[j * N + k] = r.h[i]; } } });
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * CELL - HALF, z = j * CELL - HALF, o = j * N + i; let h = base(x, z); if (ROAD[o] < R) h = lerp(rh[o], h, smooth(3.2, R, ROAD[o])); for (const k in PLACES) { const p = PLACES[k], d = Math.hypot(x - p.x, z - p.z); p.h ??= Math.max(2.4, base(p.x, p.z)); if (d < p.r * 1.7) h = lerp(p.h, h, smooth(p.r * 0.75, p.r * 1.7, d)); } H[o] = h; } }
const grid = (A, x, z) => { const u = clamp((x + HALF) / CELL, 0, N - 1.001), v = clamp((z + HALF) / CELL, 0, N - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, o = j * N + i; return f + g < 1 ? A[o] + (A[o + 1] - A[o]) * f + (A[o + N] - A[o]) * g : A[o + N + 1] + (A[o + N] - A[o + N + 1]) * (1 - f) + (A[o + 1] - A[o + N + 1]) * (1 - g); };
export const height = (x, z) => grid(H, x, z), roadDist = (x, z) => grid(ROAD, x, z);
export const slope = (x, z) => [(height(x + 1.2, z) - height(x - 1.2, z)) / 2.4, (height(x, z + 1.2) - height(x, z - 1.2)) / 2.4];
// The jetty: planks from the beach out to the boat.
export const JETTY = { x: BOAT.x, z0: 200, z1: 238, w: 3.2, y: 1.75 }; const onJetty = (x, z) => Math.abs(x - JETTY.x) < JETTY.w && z > JETTY.z0 && z < JETTY.z1;
const ground = (x, z) => onJetty(x, z) ? Math.max(JETTY.y, height(x, z)) : height(x, z);

// Things growing and lying about. Trunks and boulders are solid.
export const THINGS = { palm: [], fern: [], banana: [], boulder: [], cliff: [], log: [] }, SOLID = [];
{ const r = rng(20261223), free = (x, z, m) => roadDist(x, z) > m && Object.values(PLACES).every(p => Math.hypot(x - p.x, z - p.z) > p.r * 0.95) && !(Math.abs(x - BOAT.x) < 9 && z > 176);
  const put = (k, n, m, ok, solid, gap) => { let c = 0; for (let t = 0; t < n * 14 && c < n; t++) { const x = (r() * 2 - 1) * 250, z = (r() * 2 - 1) * 250, h = height(x, z); if (h < 0.9 || !free(x, z, m) || !ok(x, z, h)) continue; const s = 0.75 + r() * 0.6; if (gap && THINGS[k].some(o => Math.hypot(o.x - x, o.z - z) < gap)) continue; THINGS[k].push({ x, z, y: h, s, a: r() * 6.283, v: r() }); if (solid) SOLID.push({ x, z, r: solid * s, k }); c++; } };
  const wood = (x, z) => fbm(x / 34 + 40, z / 34, 3), st = (x, z) => Math.hypot(...slope(x, z));
  put('palm', 620, 4.6, (x, z, h) => st(x, z) < 0.75 && (h < 4.2 ? r() < 0.5 : wood(x, z) > 0.44), 0.3, 2.6);
  put('banana', 260, 4.2, (x, z, h) => h > 3 && st(x, z) < 0.6 && wood(x, z) > 0.5, 0, 1.8);
  put('fern', 1500, 3.7, (x, z, h) => h > 2.7 && st(x, z) < 0.9 && wood(x, z) > 0.4, 0, 0);
  put('boulder', 130, 5, (x, z, h) => h > 1.1, 0.95, 5); put('cliff', 46, 9, (x, z, h) => h > 6 && st(x, z) > 0.42, 2.3, 9); put('log', 34, 5.5, (x, z, h) => h > 2.6 && wood(x, z) > 0.45, 0.6, 8); }
// Landmarks and clutter: k model, s scale, a turn, r solid radius, t tilt
export const PROPS = [{ k: 'plane', x: -189, z: -31, s: 5.4, a: 2.1, r: 2.6, t: [0.1, 0.24], up: -0.7 }, { k: 'barrel', x: -181.5, z: -35, s: 0.48, a: 0, r: 0.4, t: [1.57, 0.4], up: 0.05 }, { k: 'crate', x: -183.5, z: -37, s: 0.5, a: 0.5, r: 0.6 },
  { k: 'tent', x: -29, z: -191, s: 2.7, a: 0.5, r: 2.5 }, { k: 'tent', x: -19.5, z: -193, s: 2.3, a: -0.5, r: 2.1 }, { k: 'fire', x: -25, z: -185.5, s: 0.62, a: 0, r: 0.7 }, { k: 'crate', x: -31.5, z: -186, s: 0.45, a: 0.9, r: 0.5 },
  { k: 'shack', x: 180, z: 11, s: 2.15, a: -1.9, r: 2.1 }, { k: 'canoe', x: 184, z: 2, s: 2.7, a: 0.7, r: 1.2 }, { k: 'barrel', x: 176.5, z: 14, s: 0.48, a: 0, r: 0.4 },
  { k: 'bunker', x: -97.5, z: -76, s: 5.2, a: 2.42, r: 3.6 }, { k: 'barrel', x: -91, z: -74.5, s: 0.48, a: 0, r: 0.4 }, { k: 'crate', x: -101.5, z: -82, s: 0.5, a: 0.7, r: 0.6 },
  { k: 'tin', x: 47, z: 3, s: 1.9, a: 1.2, r: 2.2 }, { k: 'barrel', x: 50, z: 5.5, s: 0.48, a: 0, r: 0.4 }, { k: 'barrel', x: 50.8, z: 4.9, s: 0.46, a: 2, r: 0.4 }];
for (const p of PROPS) SOLID.push({ x: p.x, z: p.z, r: p.r });
SOLID.push({ x: PLACES.hut.x, z: PLACES.hut.z, r: 3.4 }, { x: PLACES.temple.x, z: PLACES.temple.z, r: 7 }, { x: PLACES.lighthouse.x, z: PLACES.lighthouse.z, r: 6.4 });
const G = new Map(), key = (i, j) => i * 1000 + j; for (const s of SOLID) { const q = Math.ceil((s.r + 2) / 10); for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) { const k = key(Math.floor(s.x / 10) + i, Math.floor(s.z / 10) + j); (G.get(k) || G.set(k, []).get(k)).push(s); } }
export const solids = (x, z) => G.get(key(Math.floor(x / 10), Math.floor(z / 10))) || [];

export const CRATES = []; { const r = rng(77); for (let t = 0; t < 4000 && CRATES.length < 12; t++) { const x = (r() * 2 - 1) * 215, z = (r() * 2 - 1) * 215, h = height(x, z); if (h < 1.6 || roadDist(x, z) < 11.5 || Math.hypot(...slope(x, z)) > 0.42 || CRATES.some(c => Math.hypot(c.x - x, c.z - z) < 62) || solids(x, z).some(b => Math.hypot(b.x - x, b.z - z) < b.r + 3)) continue; CRATES.push({ x, z, y: h, a: r() * 6 }); } }
export const STOP = 206;
// The tsunami. u is seconds since the siren: the sea draws back, a front crosses the island from the south, then it drains.
export const SAFE = 12, WAVE = { warn: 54, end: 88, dock: 98 };
const wig = x => 7 * Math.sin(x * 0.017) + 4 * Math.sin(x * 0.043 + 1);
export const tide = s => { const u = s.siren === null ? -1 : s.t - s.siren; if (u < 0 || u > WAVE.end) return { u, on: false, f: 1e4, lo: s.sea, hi: s.sea }; return { u, on: u > 45, f: 420 - (u - 46) * 24, lo: lerp(s.sea, -3.4, smooth(6, 40, u)), hi: lerp(10.5, s.sea, smooth(76, WAVE.end, u)) }; };
export const water = (w, x, z) => { if (!w.on) return w.lo; const d = z - w.f - wig(x); return lerp(w.lo, w.hi, smooth(-3, 7, d)) + 1.4 * Math.exp(-(((d - 7) / 5) ** 2)); };
 const STAND = { hut: 6.2, temple: 9.5, lighthouse: 9, plane: 7, camp: 5.6, cove: 5.4 };
// free: no storm and nobody stranded, just the island and its crates
export function createSim(seed = 1, { free = false, found = [] } = {}) {
  const r = rng(seed), ids = Object.keys(PLACES).filter(k => !PLACES[k].shelter), who = ids.map((_, i) => i); for (let i = 5; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [who[i], who[j]] = [who[j], who[i]]; }
  const people = free ? [] : ids.map((id, i) => { const p = PLACES[id], road = ROADS.find(q => q.id === id).p.at(-1), a = Math.atan2(road[1] - p.z, road[0] - p.x), x = p.x + Math.cos(a) * STAND[id], z = p.z + Math.sin(a) * STAND[id]; return { who: who[i], place: id, x, z, y: height(x, z), yaw: 0, state: 'wait', v: 0, d: 999, seat: -1 }; });
  const s = { t: 0, siren: null, sirenAt: free ? Infinity : 140 + r() * 25, lost: 0, over: '', ev: [], free, saved: 0, sea: 0, people, trees: [], due: [], pick: -1, crates: free ? CRATES.map((c, i) => ({ ...c, got: found.includes(i) })) : [], car: { x: 8, z: 172, y: 0, vx: 0, vz: 0, vy: 0, yaw: Math.PI * 0.97, spin: 0, steer: 0, pitch: 0, roll: 0, ground: true, sp: 0, slip: 0, gas: 0, wet: 0, safe: [8, 172, Math.PI] }, goal: null };
  if (!free) for (const f of [0.40, 0.52, 0.63, 0.73, 0.82, 0.90]) s.due.push({ at: f * STORM, r: r(), side: r() < 0.5 ? 1 : -1 });
  s.car.y = ground(s.car.x, s.car.z); aim(s); return s;
}
export const riders = s => s.people.filter(p => p.state === 'ride').length;
export const boatHere = s => { const u = s.siren === null ? -1 : s.t - s.siren; return u < 12 || u > WAVE.dock; };
const DOOR = ROADS.find(r => r.id === 'bunker').p.at(-1), HIGH = ROADS.flatMap(r => r.p.filter((q, i) => i % 3 === 0 && height(...q) > SAFE + 1.5));
export const haven = s => boatHere(s) && Math.hypot(s.car.x - BOAT.x, s.car.z - STOP) < 11 ? 'boat' : Math.hypot(s.car.x - DOOR[0], s.car.z - DOOR[1]) < 9 ? 'bunker' : '';
const nearest = (l, c) => l.reduce((a, q) => { const d = Math.hypot(q[0] - c.x, q[1] - c.z); return d < a[1] ? [q, d] : a; }, [l[0], 1e9])[0];
// Where the arrow points: high ground when the wave is close, else the person you chose or the nearest, else a place to drop people.
function aim(s) {
  const c = s.car, w = s.people.filter(p => p.state === 'wait' || p.state === 'run'), full = riders(s) >= SEATS, u = s.siren === null ? -1 : s.t - s.siren; let g = null;
  if (s.free) { let b = 1e9; for (const k of s.crates) if (!k.got) { const d = Math.hypot(k.x - c.x, k.z - c.z); if (d < b) { b = d; g = { x: k.x, z: k.z, kind: 'crate' }; } } }
  else if (u > 18 && u < WAVE.end && c.y < SAFE + 0.5) { const q = nearest(HIGH, c); g = { x: q[0], z: q[1], kind: 'high' }; }
  else if (w.length && !full && s.pick !== 9) { const p = w.find(p => p.who === s.pick) || w.reduce((a, b) => a.d <= b.d ? a : b); g = { x: p.x, z: p.z, kind: 'person', p }; }
  if (!g) { const k = !boatHere(s) || (!s.free && Math.hypot(c.x - DOOR[0], c.z - DOOR[1]) < Math.hypot(c.x - BOAT.x, c.z - STOP)) ? 'bunker' : 'boat'; g = k === 'boat' ? { x: BOAT.x, z: STOP, kind: k } : { x: DOOR[0], z: DOOR[1], kind: k }; } s.goal = g;
}
// Bring a palm down across the road, away from the jeep and from the turnings.
function fell(s, d) { const L = ROADS[0].p, n = L.length; let i = Math.floor(d.r * n); for (let k = 0; k < n; k++, i = (i + 7) % n) { const p = L[i], q = L[(i + 1) % n]; if (Math.hypot(p[0] - s.car.x, p[1] - s.car.z) < 30 || ROADS.slice(1).some(r => Math.hypot(r.p[0][0] - p[0], r.p[0][1] - p[1]) < 20) || s.trees.some(t => Math.hypot(t.mx - p[0], t.mz - p[1]) < 45)) continue; const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l * d.side, nz = -(q[0] - p[0]) / l * d.side, x = p[0] - nx * 4.6, z = p[1] - nz * 4.6, t = { x, z, mx: p[0], mz: p[1], y: height(x, z), dx: nx, dz: nz, at: s.t, c: [] }; for (let e = 0; e < 7; e += 0.7) t.c.push({ x: x + nx * e, z: z + nz * e, r: 0.3 }); s.trees.push(t); s.ev.push({ tree: t }); return; } }
const WB = 1.05, TR = 0.62; // half wheelbase and half track, metres
// Forward is (sin yaw, cos yaw). input: { gas -1..1, steer -1..1 (left +), brake }
export function step(s, inp) {
  s.ev.length = 0; const c = s.car; if (s.over) inp = { gas: 0, steer: 0, brake: true }; else s.t += DT;
  const k = s.free ? 0 : s.t / STORM, wetRoad = smooth(0.5, 0.8, k); s.sea = 0.85 * smooth(0.45, 1, k); while (!s.over && s.due.length && s.t > s.due[0].at) fell(s, s.due.shift());
  if (s.siren === null && s.t > s.sirenAt && !s.over) { s.siren = s.t; s.ev.push('siren'); } const tw = s.tide = tide(s), W = (x, z) => water(tw, x, z), lvl = W(c.x, c.z); if (tw.u >= 12 && tw.u < 13) for (const p of s.people) if (p.to === 'boat' && p.state !== 'in') p.state = 'in'; if (tw.u >= WAVE.end && !s.drained) { s.drained = true; s.ev.push('drained'); } if (tw.u >= WAVE.dock && !s.docked) { s.docked = true; s.ev.push('docked'); }
  const sx = Math.sin(c.yaw), cz = Math.cos(c.yaw); let f = c.vx * sx + c.vz * cz, l = c.vx * cz - c.vz * sx;
  c.steer += clamp(inp.steer - c.steer, -DT * 5, DT * 5); c.gas += clamp(inp.gas - c.gas, -DT * 6, DT * 6);
  const rd = roadDist(c.x, c.z), deep = onJetty(c.x, c.z) && !tw.on ? 0 : clamp(lvl - c.y, 0, 2), off = smooth(3.4, 6, rd); c.wet = deep;
  if (c.ground) {
    const g = slope(c.x, c.z), hill = -(g[0] * sx + g[1] * cz), top = lerp(21, 14.5, off) * (1 - deep * 0.55); // hill < 0 when climbing
    if (c.gas > 0) f += (f < 0 ? 15 : 8.2 * Math.max(0, 1 - f / top)) * c.gas * DT; else if (c.gas < 0) f += (f > 0.4 ? 15 : 6 * Math.max(0, 1 + f / 6)) * c.gas * DT;
    f += hill * 5.2 * DT; f -= f * (0.16 + off * 0.2 + deep * 1.6) * DT; if (!c.gas) f -= clamp(f, -1, 1) * 1.5 * DT;
    if (inp.brake) f -= clamp(f, -11 * DT, 11 * DT);
    const grip = inp.brake ? 1.7 : lerp(6.5, 4.2, off) * (1 - 0.35 * wetRoad); l *= Math.exp(-grip * DT); c.slip = Math.abs(l);
    const lock = 0.56 / (1 + Math.abs(f) * 0.075), want = f * Math.tan(c.steer * lock) / (WB * 2) * (inp.brake ? 1.35 : 1); c.spin += (clamp(want, -2.3, 2.3) - c.spin) * (1 - Math.exp(-DT * 9));
  } else c.spin *= 1 - DT * 0.6;
  c.yaw += c.spin * DT; { const S = Math.sin(c.yaw), C = Math.cos(c.yaw); if (c.ground) { c.vx = S * f + C * l; c.vz = C * f - S * l; } }
  c.x += c.vx * DT; c.z += c.vz * DT;
  for (const b of hard(s, c.x, c.z)) for (const o of [0.72, -0.72]) { // two circles, nose and tail
    const px = c.x + Math.sin(c.yaw) * o, pz = c.z + Math.cos(c.yaw) * o, dx = px - b.x, dz = pz - b.z, d = Math.hypot(dx, dz) || 1, g = b.r + 0.78 - d; if (g <= 0) continue;
    const nx = dx / d, nz = dz / d, vn = c.vx * nx + c.vz * nz; c.x += nx * g; c.z += nz * g; if (vn < 0) { c.vx -= nx * vn * 1.25; c.vz -= nz * vn * 1.25; c.spin += clamp((nx * Math.cos(c.yaw) - nz * Math.sin(c.yaw)) * o * -vn * 0.12, -1, 1); if (vn < -2) s.ev.push({ hit: -vn }); } }
  if (onJetty(c.x, c.z - 1)) { const e = JETTY.w - 1; if (c.x > JETTY.x + e) { c.x = JETTY.x + e; c.vx = Math.min(0, c.vx); } if (c.x < JETTY.x - e) { c.x = JETTY.x - e; c.vx = Math.max(0, c.vx); } if (c.z > JETTY.z1 - 13) { c.z = JETTY.z1 - 13; c.vz = Math.min(0, c.vz); } }
  // Four wheels feel the ground; the body leans with them.
  const S = Math.sin(c.yaw), C = Math.cos(c.yaw), w = (o, q) => ground(c.x + S * o + C * q, c.z + C * o - S * q), fl = w(WB, TR), fr = w(WB, -TR), bl = w(-WB, TR), br = w(-WB, -TR), gy = (fl + fr + bl + br) / 4;
  const up = (gy - (c.gy ?? gy)) / DT; c.gy = gy; c.vy -= 14 * DT; c.y += c.vy * DT; const was = c.ground;
  if (c.y <= gy + 0.02) { if (!was && c.vy < -3) s.ev.push({ land: -c.vy }); c.y = gy; c.vy = clamp(up, -8, 7); c.ground = true; } else c.ground = c.y < gy + 0.12;
  const e = 1 - Math.exp(-DT * (c.ground ? 13 : 1.2)); c.pitch += (Math.atan2((fl + fr - bl - br) / 2, WB * 2) - c.pitch) * e; c.roll += (Math.atan2((fl + bl - fr - br) / 2, TR * 2) - c.roll) * e;
  c.sp = f; if (c.y > 1.3 && c.ground && rd < 5) c.safe = [c.x, c.z, c.yaw];
  if (tw.on && !s.over && lvl - c.y > 1) { s.lost += s.people.filter(p => p.state === 'ride').length; end(s, 'wave'); }
  if (s.over !== 'wave' && ((c.y < lvl - 1.5 && !tw.on) || inp.reset)) { [c.x, c.z, c.yaw] = c.safe; c.vx = c.vz = c.vy = c.spin = 0; c.y = c.gy = ground(c.x, c.z); if (!inp.reset) s.ev.push('sunk'); else s.ev.push('reset'); }
  // People run to the jeep once you stop near them, climb in, and get out at the boat.
  const slow = Math.hypot(c.vx, c.vz) < 1.6; let n = riders(s); if (n && slow && !s.over && haven(s)) { const to = haven(s); for (const m of s.people) if (m.state === 'ride') { m.state = 'walk'; m.x = c.x - C * 1.4; m.z = c.z + S * 1.4; m.slot = s.saved++; m.to = to; } s.pick = -1; s.ev.push({ saved: n, to }); n = 0; }
  for (const m of s.people) {
    if (m.state === 'safe' || m.state === 'in' || m.state === 'lost') continue; if (tw.on && !s.over && (m.state === 'wait' || m.state === 'run') && W(m.x, m.z) - m.y > 0.8) { m.state = 'lost'; m.v = 0; s.lost++; s.ev.push({ lost: m.place }); continue; } const dx = c.x - m.x, dz = c.z - m.z, d = m.d = Math.hypot(dx, dz); m.v = 0;
    if (m.state === 'wait') { m.yaw = Math.atan2(dx, dz); if (d < 26 && !m.seen && !s.over) { m.seen = true; s.ev.push(n < SEATS ? 'near' : 'full'); } if (d > 60) m.seen = false; if (d < 13 && slow && !s.over && n + s.people.filter(p => p.state === 'run').length < SEATS) { m.state = 'run'; s.ev.push('coming'); } }
    else if (m.state === 'run') { const tx = c.x - C * 1.35 - m.x, tz = c.z + S * 1.35 - m.z, q = Math.hypot(tx, tz); if (q < 0.35 || (d < 1.75 && slow)) { m.state = 'ride'; m.seat = [0, 1, 2].find(i => !s.people.some(p => p !== m && p.state === 'ride' && p.seat === i)); s.pick = -1; n++; s.ev.push({ aboard: n }); } else { move(s, m, tx / q, tz / q, 3.4); if (d > 30) m.state = 'wait'; } }
    else if (m.state === 'walk') { const inn = m.to === 'bunker', tx = (inn ? PROPS.find(p => p.k === 'bunker').x + 1.9 : JETTY.x + (m.slot % 2 ? 1.5 : -1.5)) - m.x, tz = (inn ? PROPS.find(p => p.k === 'bunker').z - 2.4 : 229 + (m.slot >> 1) * 2.2) - m.z, q = Math.hypot(tx, tz); if (q < (inn ? 1.7 : 0.2)) { m.state = inn ? 'in' : 'safe'; m.yaw = Math.PI; } else move(s, m, tx / q, tz / q, 2.6); }
    else { m.x = c.x; m.z = c.z; }
    m.y = ground(m.x, m.z);
  }
  for (let i = 0; i < s.crates.length; i++) { const q = s.crates[i]; if (!q.got && Math.hypot(q.x - c.x, q.z - c.z) < 2.3) { q.got = true; s.ev.push({ crate: i, left: s.crates.filter(e => !e.got).length }); } }
  if (inp.next && !s.over) { const w = [...s.people.filter(p => p.state === 'wait').sort((a, b) => a.d - b.d).map(p => p.who), 9], cur = s.goal.kind === 'boat' || s.goal.kind === 'bunker' ? 9 : s.goal.p?.who; if (n < SEATS) s.pick = w[(w.indexOf(cur) + 1) % w.length]; }
  aim(s);
  if (!s.over && !s.free) { const left = s.people.length - s.saved - s.lost, here = !!haven(s); if (!left && here) end(s, s.lost ? 'left' : 'all'); else if (inp.leave && here && slow) end(s, 'left'); else if (s.t > STORM) end(s, here ? 'left' : 'late'); }
  return s;
}
const end = (s, o) => { s.over = o; s.ev.push('over'); }, near2 = (t, x, z) => Math.hypot(t.mx - x, t.mz - z) < 12;
function hard(s, x, z) { let l = solids(x, z); for (const t of s.trees) if (near2(t, x, z)) l = l.concat(t.c); return l; }
function move(s, m, ux, uz, v) { m.v = v; m.yaw = Math.atan2(ux, uz); m.x += ux * v * DT; m.z += uz * v * DT; for (const b of hard(s, m.x, m.z)) { const ex = m.x - b.x, ez = m.z - b.z, g = Math.hypot(ex, ez) || 1; if (g < b.r + 0.3) { m.x = b.x + ex / g * (b.r + 0.3) - ez / g * 0.04; m.z = b.z + ez / g * (b.r + 0.3) + ex / g * 0.04; } } }
