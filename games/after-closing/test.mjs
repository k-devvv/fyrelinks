// Plays simulated nights. Bots walk to the goal and differ in how often they look behind.
import { createSim, step, field, downhill, FUSE, KEY_SPOTS, distAt, DT, sees, ROOM } from './sim.js';
import assert from 'node:assert';
const V = { halfH: 0.75, halfV: 0.55, pitch: -0.05 };
for (const k of KEY_SPOTS) { const f = field(k.x, k.z); assert(distAt(f, 0, 5.9) < 30, 'key reachable'); }
assert(sees({ x: 0, z: 0 }, { ...V, yaw: 0 }, 0, -3)); assert(!sees({ x: 0, z: 0 }, { ...V, yaw: Math.PI }, 0, -3)); assert(!sees({ x: -3.4, z: 2 }, { ...V, yaw: -Math.PI / 2 }, 3.4, 2), 'cloth hides');
// A bot does not know where the key is: it visits spots in its own order.
export function play(seed, b) {
  const s = createSim(seed); let r = seed * 7919 % 1000 / 1000; const rand = () => (r = (r * 9301 + 0.49297) % 1); const order = KEY_SPOTS.map(k => [rand(), k]).sort((a, c) => a[0] - c[0]).map(a => a[1]);
  let yaw = 0, look = b.every, looking = 0, side = 1, goal = null, f = null, near = 9, alarm = 0;
  while (!s.over && s.t < 240) {
    let g = s.stage === 0 ? order[0] : s.stage === 1 ? FUSE : { x: 0, z: 6.6 }; if (g !== goal && !(s.stage === 2 && goal?.z === 6.6)) { goal = g; f = field(g.x, g.z); }
    const dg = Math.hypot(g.x - s.p.x, g.z - s.p.z); let [mx, mz] = downhill(f, s.p.x, s.p.z); if (s.stage === 0 && dg < 1.3 && g !== s.key) { order.shift(); if (!order.length) order.push(...KEY_SPOTS); }
    if (s.stage === 2 && s.shutter > 0.62 && Math.abs(s.p.x) < 1.1 && s.p.z > 5.8) { mx = 0; mz = 1; }
    let want = Math.hypot(mx, mz) > 0.1 ? Math.atan2(-mx, -mz) : yaw; look -= DT; alarm -= DT;
    if (b.ears && alarm <= 0) for (const m of s.m) if (m.on && !m.seen && (b.late ? m.near > 0.8 : m.d < 2.4)) { looking = b.stare; alarm = 1.2; near = m; }
    if (look <= 0 && looking <= 0) { looking = b.stare; look = b.every; near = null; }
    if (looking > 0) { looking -= DT; want = near ? Math.atan2(-(near.x - s.p.x), -(near.z - s.p.z)) : want + Math.PI; }
    const d = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)); yaw += Math.sign(d) * Math.min(Math.abs(d), b.turn * DT);
    const act = s.stage === 0 ? dg < 1.3 && g === s.key : s.stage === 1 && dg < 1.15; if (act && s.stage === 1) mx = mz = 0;
    step(s, { mx: mx * b.pace, mz: mz * b.pace, run: b.run && s.stage === 2, use: act, view: { ...V, yaw } });
  }
  return s;
}
const bots = { 'watchful': { every: 3, stare: 0.45, turn: 7, pace: 1, ears: 1, run: 1 }, 'average': { every: 5, stare: 0.6, turn: 5, pace: 0.85, ears: 1, run: 1 }, 'first-timer': { every: 7, stare: 0.8, turn: 4, pace: 0.7, ears: 1, late: 1, run: 0 }, 'never looks back': { every: 1e9, stare: 0, turn: 5, pace: 0.8, ears: 0, run: 0 } };
const t0 = Date.now(), n = +process.argv[2] || 400;
for (const [k, b] of Object.entries(bots).filter(([k]) => !process.argv[3] || k.startsWith(process.argv[3]))) { let out = 0, st = 0, T = [], c = [0, 0, 0], by = [0, 0, 0]; for (let i = 1; i <= n; i++) { const s = play(i, b); if (s.over === 'out') { out++; T.push(s.t); } else if (s.over) { c[s.stage]++; by[s.by]++; } else st++; } T.sort((a, d) => a - d); console.log(k.padEnd(18), 'escaped', (out / n * 100).toFixed(0) + '%', 'median', (T[T.length >> 1] || 0).toFixed(0) + 's', 'caught by stage', c.join('/'), 'by', by.join('/'), 'timeouts', st); }
console.log('ok', n * 4, 'nights in', Date.now() - t0, 'ms');
