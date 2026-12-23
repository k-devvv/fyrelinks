// How often each kind of player finishes 1st..4th, with kite duels. node rivals.mjs [0-3]
import { readFileSync } from 'node:fs'; import { makeTrack, newCar, stepCar, robot, rng } from './sim.js'; import { newFight, stepFight, tap, escape, target, FLY } from './fight.js';
const src = readFileSync('game.js', 'utf8'), D = [...src.matchAll(/name: '(\w+)', dodge: ([\d.]+), kite: '[^']+', skill: ([\d.]+), pace: ([\d.]+), lane: (-?[\d.]+), s: (\d+)/g)].map(m => ({ dodge: +m[2], skill: +m[3], pace: +m[4] * (+process.env.PACE || 1), lane: +m[5], s: +m[6] })), band = src.match(/gap > (\d+) \? ([\d.]+) : gap < -(\d+) \? ([\d.]+)/).slice(1).map(Number), N = 60;
if (D.length !== 3) throw new Error('rivals not found');
const play = (seed, delay, slip, sigma) => {
  const T = makeTrack(seed), c = newCar(), R = rng(seed + 5), q = [], V = D.map(d => { const v = newCar(); v.s = d.s; v.u = d.lane; return { d, v }; }), idle = sigma < 0; c.human = true; c.chai = 3;
  const F = newFight(T, [{ c, human: true, dodge: 0 }, ...V.map(({ d, v }) => ({ c: v, dodge: d.dodge }))]); let i = 0, mis = 0, m = 0, sm = 0, wait = 0, hits = 0, slips = 0, ctr = 0; const gauss = () => (R() + R() + R() - 1.5) * 2;
  while (!c.done && i++ < 60 * 180) {
    let st = 0, b = false;
    if (!idle) {
      const r = robot(T, c, .6); q.push(r); const o = q.length > delay ? q.shift() : { steer: 0 }; st = Math.abs(o.steer) < .25 ? 0 : Math.sign(o.steer); if (mis > 0) { mis--; st = m; } else if (R() < slip / 60) { mis = 18; m = [-1, 0, 1][R() * 3 | 0]; } b = o.boost;
      const shot = F.shots.find(s => s.from === 0 || s.to === 0); if (shot) { shot.plan ??= FLY + gauss() * sigma; if (shot.t >= shot.plan && !shot.spent) tap(F, 0); wait = 0; } else if (c.cool <= 0 && target(F, 0) >= 0 && ++wait > delay + 25) { tap(F, 0); wait = 0; }
    }
    sm += (st - sm) * .45; stepCar(T, c, sm, b);
    V.forEach(({ d, v }, k) => { const g = v.s - c.s; v.pace = d.pace * (g > band[0] ? band[1] : g < -band[2] ? (+process.env.UP || band[3]) : 1); const r = robot(T, v, d.skill, escape(F, k + 1) ?? d.lane); stepCar(T, v, r.steer, r.boost); });
    stepFight(F); for (const e of F.ev.splice(0)) { if (e.type === 'cut' && e.to === 0) hits++; if (e.type === 'slip') slips++; if (e.counter) ctr++; }
  }
  return [1 + V.filter(({ v }) => v.done ? v.t < c.t : v.s > c.s).length, c.cuts, slips, ctr, hits, V.reduce((a, { v }) => a + v.falls, 0), c.t, c.falls];
};
const L = [['no hands', 0, 0, -1], ['beginner', 23, .7, .17], ['average', 17, .35, .11], ['good', 12, .1, .06]];
for (const [n, ...a] of process.argv[2] ? [L[process.argv[2]]] : L) { const p = [0, 0, 0, 0], s = Array(7).fill(0); for (let i = 0; i < N; i++) { const r = play(7000 + i * 3, ...a); p[r[0] - 1]++; r.slice(1).forEach((x, k) => s[k] += x / N); } console.log(n.padEnd(9), '1st-4th %', p.map(x => Math.round(x / N * 100)).join(' / '), '|', ['cuts', 'missed', 'counters', 'been cut', 'rival falls', 'time', 'falls'].map((k, i) => k + ' ' + s[i].toFixed(1)).join(', ')); }
