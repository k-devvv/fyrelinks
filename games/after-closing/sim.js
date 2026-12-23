// Rules only, no graphics: a fixed 1/60 s step, so tests and the game play the same night.
// Metres. The shutter (way out) is at z = +7, the mirror at z = -7. Facing yaw 0 looks along -z.
export const ROOM = { x: 5, z: 7, h: 3.1 }, EYE = 1.6, DT = 1 / 60;
// Solid boxes: [x0, z0, x1, z1, tall]. Only tall ones hide things.
export const BOXES = [
  [-5, -4.9, -4.45, 4.6, 1], [4.45, -4.4, 5, 3.4, 1],               // wall shelves
  [-2.5, -4.1, -1.9, -0.9, 1], [-2.5, 0.9, -1.9, 3.9, 1],           // hanging sarees, left
  [1.9, -4.1, 2.5, -0.9, 1], [1.9, 0.9, 2.5, 3.9, 1],               // hanging sarees, right
  [-0.65, -0.65, 0.65, 0.65, 0],                                    // podium
  [2.3, 5.0, 4.6, 5.6, 0],                                          // counter
  [-3.3, -7, -3.2, -5.3, 1], [-5, -5.35, -4.15, -5.25, 1],          // trial room wall and curtain
  [-4.75, -6.75, -4.25, -6.25, 0],                                  // stool in the trial room
  [-4.6, 5.3, -3.6, 6.3, 0],                                        // seated display
];
export const KEY_SPOTS = [
  { x: -4.5, y: 0.5, z: -6.5 }, { x: 4.53, y: 1.02, z: -3.2 }, { x: -4.53, y: 1.02, z: -2.4 }, { x: 0.42, y: 0.32, z: -0.42 }, { x: 4.53, y: 1.02, z: 2.4 },
];
export const FUSE = { x: 3.5, y: 1.5, z: -6.9 }, SHUTTER = { x0: -1.5, x1: 1.5, z: 7 };
export const STALKERS = [
  { id: 'saree', x: -0.7, z: -3.0 }, { id: 'lehenga', x: 1.3, z: -5.9 }, { id: 'sherwani', x: -3.4, z: 3.0 },
];
const RP = 0.26, RM = 0.3, C = 0.2, NX = 50, NZ = 70;
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

const cellX = x => Math.min(NX - 1, Math.max(0, Math.floor((x + ROOM.x) / C))), cellZ = z => Math.min(NZ - 1, Math.max(0, Math.floor((z + ROOM.z) / C)));
const midX = i => (i + 0.5) * C - ROOM.x, midZ = j => (j + 0.5) * C - ROOM.z;
const FREE = new Uint8Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = midX(i), z = midZ(j);
  FREE[j * NX + i] = Math.abs(x) < ROOM.x - RM && Math.abs(z) < ROOM.z - RM && !BOXES.some(b => x > b[0] - RM && x < b[2] + RM && z > b[1] - RM && z < b[3] + RM) ? 1 : 0;
}
const nearestFree = (x, z) => { let best = -1, bd = 1e9; const ci = cellX(x), cj = cellZ(z); for (let j = Math.max(0, cj - 6); j <= Math.min(NZ - 1, cj + 6); j++) for (let i = Math.max(0, ci - 6); i <= Math.min(NX - 1, ci + 6); i++) if (FREE[j * NX + i]) { const d = (midX(i) - x) ** 2 + (midZ(j) - z) ** 2; if (d < bd) { bd = d; best = j * NX + i; } } return best; };
const N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
// Walking distance from every cell to a goal (cells relaxed in rounds; the room is small).
export function field(x, z, out = new Float32Array(NX * NZ)) {
  out.fill(1e9); const s = nearestFree(x, z); if (s < 0) return out; out[s] = 0; let q = [s];
  while (q.length) { const n = []; for (const c of q) { const i = c % NX, j = c / NX | 0; for (const [a, b, w] of N8) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= NX || v >= NZ) continue; const k = v * NX + u; if (!FREE[k] || (a && b && (!FREE[j * NX + u] || !FREE[v * NX + i]))) continue; const d = out[c] + w * C; if (d < out[k] - 1e-4) { out[k] = d; n.push(k); } } } q = n; }
  return out;
}
export const distAt = (f, x, z) => { const k = nearestFree(x, z); return k < 0 ? 1e9 : f[k]; };
// Direction to walk down a distance field, looking a few cells ahead so paths are smooth.
export function downhill(f, x, z, ahead = 3) {
  let c = nearestFree(x, z); if (c < 0) return [0, 0];
  for (let n = 0; n < ahead; n++) { let b = c; const i = c % NX, j = c / NX | 0; for (const [a, d] of N8) { const u = i + a, v = j + d; if (u < 0 || v < 0 || u >= NX || v >= NZ) continue; const k = v * NX + u; if (FREE[k] && f[k] < f[b] && !(a && d && (!FREE[j * NX + u] || !FREE[v * NX + i]))) b = k; } if (b === c) break; c = b; }
  const dx = midX(c % NX) - x, dz = midZ(c / NX | 0) - z, l = Math.hypot(dx, dz); return l < 0.02 ? [0, 0] : [dx / l, dz / l];
}
function blocked(x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0;
  for (const b of BOXES) { if (!b[4]) continue; let a = 0, e = 1; for (const [o, d, lo, hi] of [[x0, dx, b[0], b[2]], [z0, dz, b[1], b[3]]]) { if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) { a = 2; break; } } else { let p = (lo - o) / d, q = (hi - o) / d; if (p > q) [p, q] = [q, p]; a = Math.max(a, p); e = Math.min(e, q); } } if (a <= e) return true; }
  return false;
}
// Can the player see a figure standing at x,z? view = { yaw, pitch, halfH, halfV } in radians.
export function sees(p, v, x, z) {
  const dx = x - p.x, dz = z - p.z, d = Math.max(0.05, Math.hypot(dx, dz)), wide = Math.atan(0.42 / d);
  if (Math.abs(wrap(Math.atan2(-dx, -dz) - v.yaw)) > v.halfH + wide) return false;
  if (Math.atan2(1.82 - EYE, d) < v.pitch - v.halfV || Math.atan2(-EYE, d) > v.pitch + v.halfV) return false;
  const nx = -dz / d * 0.3, nz = dx / d * 0.3;
  return !blocked(p.x, p.z, x, z) || !blocked(p.x, p.z, x + nx, z + nz) || !blocked(p.x, p.z, x - nx, z - nz);
}
export const STALK = { speed: [1.0, 1.3, 1.7], dark: 1.6, reach: 0.88, grab: 1.35 };
export function createSim(seed = 1) {
  const r = rng(seed), key = KEY_SPOTS[Math.floor(r() * KEY_SPOTS.length)];
  return {
    r, t: 0, key, stage: 0, hold: 0, power: 0, shutter: 0, over: null, by: null, walked: 0, wind: 1, dark: 0, warn: 0, nextDark: 24 + r() * 8, f: null, fT: 0, ev: [],
    p: { x: 0, z: 5.9, step: 0 }, m: STALKERS.map((s, i) => ({ ...s, i, yaw: i === 2 ? -2.2 : 0, on: false, seen: true, near: 0, moving: 0, stepD: 0 })),
  };
}
function slide(o, dx, dz, rad, s) {
  const hit = (x, z) => Math.abs(x) > ROOM.x - rad || z < -ROOM.z + rad || (z > ROOM.z - rad && !(s.shutter > 0.62 && Math.abs(x) < SHUTTER.x1 - rad)) || BOXES.some(b => x > b[0] - rad && x < b[2] + rad && z > b[1] - rad && z < b[3] + rad);
  if (!hit(o.x + dx, o.z)) o.x += dx; if (!hit(o.x, o.z + dz)) o.z += dz;
}
// What pressing "use" would do from here, or null.
export function target(s) {
  const d = (a, r) => Math.hypot(a.x - s.p.x, a.z - s.p.z) < r;
  if (s.stage === 0 && d(s.key, 1.35)) return 'key'; if (s.stage === 1 && d(FUSE, 1.2)) return 'fuse'; return null;
}
// input: { mx, mz } wanted direction in the world (length 0..1), run, use, view
export function step(s, inp) {
  s.ev.length = 0; if (s.over) return s; s.t += DT; const p = s.p, v = inp.view;
  const run = inp.run && s.wind > 0 && !s.spent, sp = run ? 3.3 : 2.05, l = Math.hypot(inp.mx, inp.mz), k = l > 1 ? 1 / l : 1, ox = p.x, oz = p.z;
  if (run && l > 0.1) { s.wind -= DT / 4; if (s.wind <= 0) { s.wind = 0; s.spent = true; s.ev.push('winded'); } } else { s.wind = Math.min(1, s.wind + DT / 6); if (s.wind > 0.35) s.spent = false; }
  const busy = s.hold > 0 ? 0.25 : 1; slide(p, inp.mx * k * sp * busy * DT, inp.mz * k * sp * busy * DT, RP, s);
  for (const m of s.m) { const dx = p.x - m.x, dz = p.z - m.z, d = Math.hypot(dx, dz); if (d < 0.46 && d > 0.001) {
    // Shoulder past: it slides back and aside, so a figure in a gap can never trap the player.
    const g = 0.46 - d, ux = dx / d, uz = dz / d, sg = (inp.mx * uz - inp.mz * ux) >= 0 ? 1 : -1, tx = -ux * g + uz * g * -sg * 0.7, tz = -uz * g - ux * g * -sg * 0.7;
    if (FREE[cellZ(m.z + tz) * NX + cellX(m.x + tx)]) { m.x += tx; m.z += tz; } else slide(p, ux * g + uz * g * sg, uz * g - ux * g * sg, RP, s);
    m.shove = (m.shove || 0) + g; if (m.shove > 0.3) { m.shove = 0; s.ev.push({ scrape: m.i }); }
  } }
  const moved = Math.hypot(p.x - ox, p.z - oz); s.walked += moved; p.step += moved; if (p.step > (run ? 0.95 : 0.72)) { p.step = 0; s.ev.push('step'); }

  // Torch: sputters first (a fair warning), then dies for a moment. Nobody is being watched in the dark.
  if (s.dark > 0) { s.dark -= DT; if (s.dark <= 0) { s.dark = 0; s.nextDark = s.t + 15 + s.r() * 12; s.ev.push('lit'); } }
  else if (s.t > s.nextDark) { s.dark = 0.75 + s.r() * 0.5; s.warn = 0; s.ev.push('dark'); }
  else s.warn = s.t > s.nextDark - 1.1 && s.t > 5 ? 1 : 0;

  const tg = target(s);
  if (tg === 'key' && inp.use) { s.stage = 1; s.ev.push('key'); s.nextDark = Math.min(s.nextDark, s.t + 7); }
  if (tg === 'fuse' && inp.use) { s.hold += DT / 2.6; if (s.hold >= 1) { s.stage = 2; s.hold = 0; s.power = DT; s.ev.push('power'); s.nextDark = 1e9; } } else s.hold = Math.max(0, s.hold - DT);
  if (s.power) {
    const b = s.power; s.power += DT; s.shutter = Math.min(1, s.power / 11);
    if (b < 6 && s.power >= 6) { s.dark = 1.5; s.ev.push('dark', 'trip'); } if (b < 11 && s.power >= 11) s.ev.push('open');
  }
  if (p.z > ROOM.z + 0.15) { s.over = 'out'; s.ev.push('out'); return s; }

  const lit = s.dark <= 0; if (!s.m[0].on && (s.walked > 3.2 || s.t > 9)) s.m[0].on = true; if (s.stage > 0) s.m[1].on = true; if (s.stage > 1) s.m[2].on = true;
  s.fT -= DT; if (s.fT <= 0) { const c = cellZ(p.z) * NX + cellX(p.x); if (c !== s.fc) { s.f = field(p.x, p.z, s.f || undefined); s.fc = c; } s.fT = 0.2; }
  for (const m of s.m) {
    const was = m.seen; m.seen = lit && sees(p, v, m.x, m.z); const d = Math.hypot(p.x - m.x, p.z - m.z); m.d = d;
    if (m.seen && !was && m.crept > 0.6) { s.ev.push({ spot: m.i, d }); m.crept = 0; }
    m.moving = Math.max(0, m.moving - DT); if (!m.on) continue; if (m.seen) { m.near = 0; continue; }
    if (d > STALK.reach) {
      const [ax, az] = d < 1.4 && !blocked(m.x, m.z, p.x, p.z) ? [(p.x - m.x) / d, (p.z - m.z) / d] : downhill(s.f, m.x, m.z), sd = STALK.speed[s.stage] * (lit ? 1 : STALK.dark) * DT, nx = m.x + ax * sd, nz = m.z + az * sd;
      // Never step into the light: they wait just out of sight. Nor into each other.
      if ((ax || az) && !(lit && sees(p, v, nx, nz)) && !s.m.some(o => o !== m && Math.hypot(o.x - nx, o.z - nz) < 0.65 && Math.hypot(o.x - nx, o.z - nz) < Math.hypot(o.x - m.x, o.z - m.z))) { m.x = nx; m.z = nz; m.crept = (m.crept || 0) + sd; m.moving = 0.15; m.stepD += sd; if (m.stepD > 0.55) { m.stepD = 0; s.ev.push({ scrape: m.i }); } }
      m.near = Math.max(0, m.near - DT);
    } else { if (!m.near) s.ev.push({ breath: m.i }); m.near += DT; if (m.near > STALK.grab) { s.over = 'caught'; s.by = m.i; s.ev.push('caught'); return s; } }
    m.yaw = Math.atan2(p.x - m.x, p.z - m.z);
  }
  return s;
}
