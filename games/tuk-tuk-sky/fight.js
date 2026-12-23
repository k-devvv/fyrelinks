// Kite duels (pench) and slipstreams. Rules only, no graphics, so races can be simulated.
import { DT, rng } from './sim.js';
export const FLY = 1.1, STUN = 1.4, GOOD = .15, PERFECT = .06, REST = 4.5;

// drivers: [{ c: car, human, dodge: chance 0..1 }]
export const newFight = (T, drivers) => ({ T, d: drivers, shots: [], ev: [], t: 0, chain: 0, chainT: 0, calm: 0, R: rng(T.seed ^ 0x7177) });

// computer drivers never attack you just before a jump: losing speed there would mean a certain fall
export const jumpSoon = (T, s) => { for (let i = Math.floor(s); i < s + 115 && i < T.n; i += 3) if (!T.road[i]) return true; return false; };

// nearest driver ahead, or (for the player only) just behind
export function target(f, i) {
  const me = f.d[i].c, human = f.d[i].human; let best = -1, near = 1e9;
  f.d.forEach(({ c }, j) => {
    if (j === i || c.done || c.safe > 0 || f.shots.some(q => q.to === j || q.from === j) || !human && (jumpSoon(f.T, c.s) || f.d[j].human && f.t < f.calm)) return;
    const gap = c.s - me.s, cost = gap > 0 && gap < 60 ? gap : human && gap <= 0 && gap > -25 ? 60 - gap : 1e9;
    if (cost < near) { near = cost; best = j; }
  });
  return best;
}
export function fire(f, i) {
  const { c, human } = f.d[i], ready = human ? c.cool <= 0 : c.kite, to = ready && !c.done && c.stun <= 0 && !f.shots.some(q => q.from === i) ? target(f, i) : -1; if (to < 0) return false;
  const q = f.d[to], mark = q.c.u; if (q.human) f.calm = f.t + 10; f.shots.push({ from: i, to, t: 0, mark, wide: human && c.kite ? 1.7 : 1, lane: !q.human && !human && f.R() < q.dodge ? mark + (mark > 0 ? -3.4 : 3.4) : null });
  c.kite = 0; c.aim = 0; if (human) c.cool = REST; f.ev.push({ type: 'fire', from: i, to }); return true;
}
function cut(f, from, to, best, counter) {
  const a = f.d[from], v = f.d[to].c; v.stun = f.d[to].human ? STUN : .9; v.boost = 0; v.tow = 0; v.safe = f.d[to].human ? 6 : 5; a.c.cuts++;
  if (a.human) { f.chain = f.chainT > 0 ? f.chain + 1 : 1; f.chainT = 6; a.c.cool = 2; a.c.boost = Math.max(a.c.boost, best ? .8 : .5); if (best) a.c.chai = Math.min(9, a.c.chai + 1); }
  f.ev.push({ type: 'cut', from, to, best, counter, chain: a.human ? f.chain : 0 });
}
const end = (f, q) => { f.shots = f.shots.filter(o => o !== q); };

// The player's one button. Starts a duel, or strikes when the ring closes.
export function tap(f, i) {
  const q = f.shots.filter(o => o.from === i || o.to === i).sort((a, b) => Math.abs(a.t - FLY) - Math.abs(b.t - FLY))[0];
  if (!q) return fire(f, i) ? 'fire' : 'none';
  if (q.t < .3 || q.spent) return 'early';                       // ignore a nervous double press
  const off = Math.abs(q.t - FLY), good = GOOD * q.wide, best = off < PERFECT * q.wide;
  if (q.from === i) { end(f, q); if (off < good) cut(f, i, q.to, best, false); else f.ev.push({ type: 'slip', from: i, to: q.to, early: q.t < FLY }); return 'strike'; }
  if (off < good) { end(f, q); cut(f, i, q.from, best, true); return 'strike'; }
  q.spent = true; f.ev.push({ type: 'fumble', from: q.from, to: i }); return 'strike';
}
// where a computer driver should steer to escape, or null
export const escape = (f, i) => f.shots.find(q => q.to === i)?.lane ?? null;

export function stepFight(f) {
  f.t += DT; f.chainT = Math.max(0, f.chainT - DT);
  f.d.forEach(({ c, human }, i) => {
    for (const k of ['stun', 'safe', 'tow', 'cool']) c[k] = Math.max(0, c[k] - DT);
    if (c.done) return;
    if (human && c.kite) c.cool = 0;
    const behind = f.d.some(({ c: o }, j) => j !== i && o.s - c.s > 2.5 && o.s - c.s < 15 && Math.abs(o.u - c.u) < 1.4 && !o.done);
    c.draft = behind && c.v > 20 ? c.draft + DT : Math.max(0, c.draft - DT * 2);
    if (c.draft > .6 && c.stun <= 0) { if (c.tow <= 0) f.ev.push({ type: 'tow', from: i }); c.tow = .7; }
    if (!human && c.kite) { if (!c.aim) c.aim = 1.2 + f.R() * 2.6; c.aim -= DT; if (c.aim <= 0) { c.aim = .5; if (f.t > 6) fire(f, i); } }
  });
  for (const q of [...f.shots]) {
    q.t += DT; const a = f.d[q.from], v = f.d[q.to], duel = a.human || v.human; if (q.t < FLY + (duel ? GOOD * q.wide : 0)) continue;
    end(f, q); if (a.human) { f.ev.push({ type: 'slip', from: q.from, to: q.to, early: false }); continue; }
    if (!v.c.done && Math.abs(v.c.u - q.mark) < 1.5 && v.c.air < .15) cut(f, q.from, q.to, false, false); else { v.c.safe = 3; f.ev.push({ type: 'miss', from: q.from, to: q.to }); }
  }
}
