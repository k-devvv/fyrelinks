// Track builder, driving rules and robot driver. No graphics here, so it can be tested on its own.
export const DT = 1 / 60;
const G = 22, CRUISE = 30, BOOST = 43, STEER = 12, GRIP = 12, DRIFT = 2.2;
export const BOOST_TIME = 1.6, CHAI_PER_BOOST = 3;

export const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// One sample per metre: x, y, z, heading, curve, width, and whether there is road.
export function makeTrack(seed) {
  const R = rng(seed), between = (a, b) => a + (b - a) * R();
  const T = { seed, x: [], y: [], z: [], th: [], k: [], w: [], road: [], crates: [], chai: [], pads: [], checks: [0], theme: Math.floor(R() * 3) };
  let x = 0, y = 0, z = 0, th = 0, k = 0;
  const step = (kk, slope, w, road = 1) => {
    k += (kk - k) * .12; th += k; x += Math.sin(th); z -= Math.cos(th); y += slope;
    T.x.push(x); T.y.push(y); T.z.push(z); T.th.push(th); T.k.push(k); T.w.push(w); T.road.push(road);
  };
  const run = (n, kk, slope, w) => { for (let i = 0; i < n; i++) step(kk, typeof slope === 'function' ? slope(i / n) : slope, w); };
  const at = () => T.x.length;
  const chai = (s, u) => { for (let i = 0; i < 3; i++) T.chai.push({ s: s + i * 5, u }); };
  const side = () => R() < .5 ? -1 : 1;
  run(45, 0, 0, 12);
  let last = '';
  while (at() < 1250) {
    const hard = at() / 1250;
    let kind; do kind = ['curve', 'curve', 'crates', 'gap', 'gap', 'narrow', 'hills', 'roller'][Math.floor(R() * 8)]; while (kind === last);
    last = kind;
    const s = at();
    if (kind === 'curve') {
      const dir = Math.abs(th) > .5 ? -Math.sign(th) : side(), n = Math.round(between(50, 75));
      run(n, dir / between(95 - 30 * hard, 120 - 30 * hard), -.05, 10.5 - hard);
      chai(s + n * .5, dir * 2.6);
    } else if (kind === 'crates') {
      run(75, 0, -.03, 11);
      const a = side() * between(1.5, 3.4);
      T.crates.push({ s: s + 28, u: a }, { s: s + 56, u: -a * .8 });
      if (hard > .35) T.crates.push({ s: s + 56, u: -a * .8 + Math.sign(a) * 2.6 });
      chai(s + 24, -a);
    } else if (kind === 'gap') {
      T.pads.push({ s: s + 6, u: 0 });
      run(24, 0, 0, 10); run(14, 0, .24, 10);
      const gap = Math.round(between(10, 13 + 6 * hard));
      for (let i = 0; i < gap; i++) step(0, -4.6 / gap, 10, 0);
      run(34, 0, 0, 12);
      T.checks.push(at() - 12);
    } else if (kind === 'narrow') {
      run(12, 0, 0, 8); run(Math.round(between(35, 55)), side() / 190, -.04, 6 - hard); run(10, 0, 0, 9);
      chai(s + 28, 0);
    } else if (kind === 'hills') {
      run(80, 0, p => Math.sin(p * Math.PI * 4) * .2 - .03, 10);
      chai(s + 34, side() * 2);
    } else {
      run(70, 0, -.02, 11);
      T.crates.push({ s: s + 38, u: 0, amp: 3.6, w: 1.5 + hard, p: R() * 6 });
      chai(s + 50, side() * 2.5);
    }
    run(14, 0, 0, 11);
    if (s - T.checks.at(-1) > 120) T.checks.push(at() - 7);
  }
  T.finish = at() + 10;
  run(70, 0, 0, 13);
  T.n = at();
  // the road narrows gradually, and wide road has side rails
  for (let i = 1; i < T.n; i++) T.w[i] = Math.min(T.w[i], T.w[i - 1] + .15);
  for (let i = T.n - 2; i >= 0; i--) T.w[i] = Math.min(T.w[i], T.w[i + 1] + .15);
  T.rail = T.w.map((w, i) => T.road[i] && w > 6.9 ? 1 : 0);
  // string spools: pick one up to cut a kite. Own random stream, so tracks stay the same.
  const Q = rng(seed ^ 0x2b1d); T.spools = [];
  for (let s = 95; s < T.finish - 90; s += 8) {
    let ok = T.w[s] > 9; for (let i = s - 12; i < s + 26; i++) if (!T.road[i]) ok = false;
    if (T.crates.some(q => Math.abs(q.s - s) < 13) || T.pads.some(q => Math.abs(q.s - s) < 9)) ok = false;
    if (ok) { T.spools.push({ s, u: -2.7 }, { s, u: Q() < .5 ? 0 : 2.7 }); s += 105; }
  }
  return T;
}

// Smooth position lookup along the track, u metres to the right of the centre line.
export function place(T, s, u, out = {}) {
  s = clamp(s, 0, T.n - 1.001); const i = Math.floor(s), f = s - i, L = a => a[i] + (a[i + 1] - a[i]) * f;
  out.th = L(T.th); out.y = L(T.y); out.x = L(T.x) + Math.cos(out.th) * u; out.z = L(T.z) + Math.sin(out.th) * u;
  return out;
}
export const crateU = (c, t) => c.amp ? Math.sin(t * c.w + c.p) * c.amp : c.u;

export const newCar = () => ({ s: 12, u: 0, y: 0, v: 0, uv: 0, vy: 0, air: 0, t: 0, chai: 0, boost: 0, falls: 0, pace: 1, stuck: 0, hits: 0, got: new Set(), hit: new Set(), gotK: new Set(), near: new Set(), kite: 0, cool: 0, stun: 0, safe: 0, tow: 0, draft: 0, cuts: 0, human: false, check: 12, done: false, ev: [] });

// gas: 1 = go, 0 = coast to a stop, -1 = brake
export function stepCar(T, c, steer, wantBoost, gas = 1) {
  c.ev.length = 0;
  if (c.done) { c.v *= .97; c.s = Math.min(T.n - 3, c.s + c.v * DT); c.y = place(T, c.s, 0).y; return; }
  c.t += DT;
  if (wantBoost && c.boost <= 0 && c.chai >= CHAI_PER_BOOST) { c.chai -= CHAI_PER_BOOST; c.boost = BOOST_TIME; c.ev.push('boost'); }
  c.boost = Math.max(0, c.boost - DT);
  const mul = c.pace * (c.stun > 0 ? .5 : c.tow > 0 ? 1.13 : 1), top = gas < 0 ? 0 : c.boost > 0 ? BOOST * mul : gas > 0 ? CRUISE * mul : 0;
  c.v += clamp(top - c.v, (gas < 0 ? -45 : c.stun > 0 ? -32 : -14) * DT, (c.boost > 0 ? 40 : 17) * DT);
  const i = Math.floor(c.s), ground = !c.air;
  c.uv += (steer * STEER * Math.min(1, c.v / 8) * (ground ? 1 : .8) - c.uv) * GRIP * DT;
  if (ground) c.uv -= T.k[i] * c.v * c.v * DRIFT * DT;
  c.s += c.v * DT; c.u += c.uv * DT;
  const j = Math.min(T.n - 2, Math.floor(c.s)), g = place(T, c.s, 0).y;
  const lim = T.w[j] / 2 - .55; c.scrape = false;
  if (T.rail[j] && Math.abs(c.u) > lim && Math.abs(c.u) < lim + 1.6 && c.y > g - 1 && c.y < g + 1) { const sd = Math.sign(c.u); c.u = sd * lim; if (c.uv * sd > 0) { if (c.uv * sd > 5) c.ev.push('bump'); c.uv *= -.15; } c.v = Math.min(c.v, Math.max(14, c.v - 30 * DT)); c.scrape = true; }
  const onRoad = T.road[j] && Math.abs(c.u) < T.w[j] / 2 + .8;
  const vy = c.vy - G * DT, y = c.y + vy * DT;
  if (onRoad && y <= g + .03 && c.y > g - 1.3) {
    if (c.air > .25) c.ev.push('land');
    c.vy = clamp((g - c.y) / DT, -20, 14); c.y = g; c.air = 0;
  } else { c.vy = vy; c.y = y; c.air += DT; }
  if (c.air === 0 || c.y - g < 2) for (let n = 0; n < T.chai.length; n++) { const q = T.chai[n]; if (!c.got.has(n) && Math.abs(q.s - c.s) < 1.6 && Math.abs(q.u - c.u) < 1.7) { c.got.add(n); c.chai = Math.min(9, c.chai + 1); c.ev.push('chai'); } }
  if (c.y - g < 1.2) for (let n = 0; n < T.crates.length; n++) { const q = T.crates[n]; if (!c.hit.has(n) && Math.abs(q.s - c.s) < 1.5 && Math.abs(crateU(q, c.t) - c.u) < 1.9) { c.hit.add(n); c.v *= .35; c.boost = 0; c.hits++; c.ev.push('hit'); } }
  if (c.y - g < 1.6 && !c.kite) for (let n = 0; n < T.spools.length; n++) { const q = T.spools[n]; if (!c.gotK.has(n) && Math.abs(q.s - c.s) < 1.6 && Math.abs(q.u - c.u) < 1.6) { c.gotK.add(n); c.kite = 1; c.ev.push('spool'); break; } }
  if (c.human) for (let n = 0; n < T.crates.length; n++) { const q = T.crates[n]; if (c.s > q.s && !c.near.has(n)) { c.near.add(n); if (!c.hit.has(n) && c.y - g < 1.2 && Math.abs(crateU(q, c.t) - c.u) < 2.9) { c.chai = Math.min(9, c.chai + 1); c.ev.push('near'); } } }
  if (ground) for (const q of T.pads) if (Math.abs(q.s - c.s) < 1.5 && c.boost < .9) { c.boost = .9; c.ev.push('boost'); }
  if (ground) for (const q of T.checks) if (c.s > q && q > c.check) { c.check = q; c.stuck = 0; }
  if (c.y < g - 7) { c.falls++; if (++c.stuck >= 4) { c.check = T.checks.find(q => q > c.check) ?? T.finish - 5; c.stuck = 0; } Object.assign(c, { s: c.check, u: 0, uv: 0, vy: 0, v: 22, air: 0, boost: 0 }); c.y = place(T, c.s, 0).y; c.ev.push('fall'); }
  if (c.s >= T.finish) { c.done = true; c.ev.push('finish'); }
}

// Robot driver: dodges crates, collects some chai, boosts on straights. skill 0..1
export function robot(T, c, skill = .8, lane = 0) {
  const edge = T.w[Math.min(T.n - 1, Math.floor(c.s + 8))] / 2 - 1.6; let goal = clamp(lane, -edge, edge);
  for (let n = 0; n < T.chai.length; n++) { const q = T.chai[n]; if (!c.got.has(n) && q.s > c.s && q.s < c.s + 26) { goal = q.u * skill; break; } }
  if (!c.kite) { const q = T.spools.find((q, n) => !c.gotK.has(n) && q.s > c.s && q.s < c.s + 24 && Math.abs(q.u - goal) < 2.8); if (q) goal = q.u; }
  const near = T.crates.filter(q => q.s > c.s - 1 && q.s < c.s + 34);
  if (near.length) {
    const first = near[0].s, w = T.w[Math.floor(c.s)] / 2 - .8;
    const us = near.filter(q => q.s === first).map(q => crateU(q, c.t + (q.s - c.s) / Math.max(12, c.v)));
    let best = -1e9; for (let u = -w; u <= w; u += .4) { const room = Math.min(3.2, ...us.map(q => Math.abs(q - u))) * 10 - Math.abs(u - c.u) - Math.abs(u) * .2; if (room > best) { best = room; goal = u; } }
  }
  const i = Math.min(T.n - 1, Math.floor(c.s + 6)), push = T.k[i] * c.v * c.v * DRIFT / GRIP / STEER;
  const steer = clamp((goal - c.u) * .55 - c.uv * .06 + push, -1, 1);
  let straight = true; for (let s = Math.floor(c.s); s < c.s + 75 && s < T.n; s++) if (Math.abs(T.k[s]) > .004) straight = false;
  return { steer, boost: straight && !near.length && skill > .5 };
}

// Ghost = [s, u, height] three times a second, plus the finish time.
export const GHOST_EVERY = 20;
export function record(T, c, list) { list.push([c.s, c.u, c.y - place(T, c.s, 0).y]); }
export function robotRun(T, skill) {
  const c = newCar(), g = []; let i = 0;
  while (!c.done && i < 60 * 240) { if (i % GHOST_EVERY === 0) record(T, c, g); const r = robot(T, c, skill); stepCar(T, c, r.steer, r.boost); i++; }
  record(T, c, g);
  return { ghost: g, time: c.t, done: c.done, falls: c.falls, hits: c.hits };
}
export function ghostAt(g, t) {
  const f = t / DT / GHOST_EVERY, i = Math.min(g.length - 2, Math.floor(f)), p = Math.min(1, f - i), a = g[i], b = g[i + 1];
  if (b[0] < a[0] - 5) return a;
  return [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * p);
}

// A run packed into short text, so a challenge needs no server.
export function pack(seed, time, name, g) {
  const nm = [...name.replace(/[^\x20-\x7e]/g, '')].slice(0, 12), b = new Uint8Array(9 + nm.length + g.length * 4), v = new DataView(b.buffer);
  v.setUint32(0, seed); v.setUint32(4, Math.round(time * 1000)); b[8] = nm.length; nm.forEach((ch, i) => b[9 + i] = ch.charCodeAt(0));
  g.forEach((q, i) => { const o = 9 + nm.length + i * 4; v.setUint16(o, clamp(Math.round(q[0] * 20), 0, 65535)); b[o + 2] = clamp(Math.round((q[1] + 12.8) * 10), 0, 255); b[o + 3] = clamp(Math.round((q[2] + 13) * 10), 0, 255); });
  let s = ''; b.forEach(n => s += String.fromCharCode(n));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function unpack(text) {
  try {
    const raw = atob(text.trim().replace(/^.*#/s, '').replace(/-/g, '+').replace(/_/g, '/')), b = Uint8Array.from(raw, ch => ch.charCodeAt(0)), v = new DataView(b.buffer);
    const seed = v.getUint32(0), time = v.getUint32(4) / 1000, len = b[8], g = [];
    if (len > 12 || time < 15 || time > 600) return null;
    for (let o = 9 + len; o + 4 <= b.length; o += 4) g.push([v.getUint16(o) / 20, b[o + 2] / 10 - 12.8, b[o + 3] / 10 - 13]);
    if (g.length < 30) return null;
    return { seed, time, name: String.fromCharCode(...b.slice(9, 9 + len)) || 'A friend', ghost: g };
  } catch { return null; }
}
