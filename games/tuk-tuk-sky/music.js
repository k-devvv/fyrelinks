// An original festival tune, played live by code: dhol, claps, bass, plucked strings and a shehnai-like lead.
const NOTE = { 1: 62, 2: 64, 3: 66, 4: 67, 5: 69, 6: 71, 7: 72, 8: 74, 9: 76, a: 78, b: 79 };
// one symbol per half beat: a number is a note, - holds it, . is silence
const TUNE = [
  '55653-45', '67654-..', '55658-76', '5-432-1-',
  '55653-45', '67654-68', '8-765-65', '4-321-..',
  '77876-56', '654-456-', '56543-23', '23432-..',
  '8-89a-98', '987-678-', '87656-54', '345-8---'];
const ROOT = [38, 43, 38, 45, 38, 43, 38, 45, 36, 43, 38, 45, 38, 36, 43, 38];
const DHA = 'x..x..x.x..x..x.', NA = '..x.x.x...x.x.xx', FILL = 'x.xxx.xxx.xxxxxx', BPM = { menu: 92, count: 116, race: 116, final: 130 };
const hz = m => 440 * 2 ** ((m - 69) / 12);

export function makeMusic(ac, out) {
  const bus = ac.createGain(), squash = ac.createDynamicsCompressor(); squash.threshold.value = -16; squash.ratio.value = 4; bus.connect(squash).connect(out);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
  const hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), hd = hiss.getChannelData(0); for (let i = 0; i < hd.length; i++) hd[i] = rnd();
  const env = (t, vol, len, attack = .003) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len); g.connect(bus); return g; };
  const osc = (type, f, t, len, to) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(t + len + .02); return o; };
  const burst = (t, vol, len, type, f, q = 1) => { const n = ac.createBufferSource(), b = ac.createBiquadFilter(); n.buffer = hiss; b.type = type; b.frequency.value = f; b.Q.value = q; n.connect(b).connect(env(t, vol, len, .001)); n.start(t, Math.abs(rnd()) * .7, len + .02); };
  const dha = (t, v = 1) => { osc('sine', 165, t, .32, env(t, .85 * v, .32)).frequency.exponentialRampToValueAtTime(58, t + .13); burst(t, .16 * v, .04, 'lowpass', 1400); };
  const na = (t, v = 1) => { osc('triangle', 470, t, .1, env(t, .2 * v, .1)).frequency.exponentialRampToValueAtTime(330, t + .06); burst(t, .15 * v, .045, 'bandpass', 2300, 1.4); };
  const clap = (t, v = 1) => { for (const d of [0, .011, .024]) burst(t + d, .22 * v, .09, 'bandpass', 1500, 1.1); };
  const shake = (t, v = 1) => burst(t, .055 * v, .035, 'highpass', 7000);
  const bass = (t, m, len, v = 1) => { osc('triangle', hz(m), t, len, env(t, .34 * v, len, .008)); osc('sine', hz(m), t, len, env(t, .22 * v, len, .008)); };
  // plucked string: a short noise that rings and softens, made once per note
  const strings = new Map();
  const pluck = (t, m, v = 1) => {
    if (!strings.has(m)) { const n = Math.floor(ac.sampleRate * 1.3), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), p = ac.sampleRate / hz(m) - .5, k = Math.floor(p), f = p - k; for (let i = 0; i < k + 2; i++) d[i] = rnd() * .8; for (let i = k + 2; i < n; i++) { const a = d[i - k] * (1 - f) + d[i - k - 1] * f, c = d[i - k - 1] * (1 - f) + d[i - k - 2 < 0 ? 0 : i - k - 2] * f; d[i] = (a + c) * .4985; } for (let i = n - 2000; i < n; i++) d[i] *= (n - i) / 2000; strings.set(m, b); }
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = strings.get(m); g.gain.value = .3 * v; s.connect(g).connect(bus); s.start(t);
  };
  const lead = (t, m, len, v = 1) => {
    const g = ac.createGain(), f = ac.createBiquadFilter(), wob = ac.createOscillator(), depth = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 2300; f.Q.value = 1.5;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.075 * v, t + .03); g.gain.setValueAtTime(.075 * v, t + Math.max(.04, len - .05)); g.gain.linearRampToValueAtTime(.0001, t + len); f.connect(g).connect(bus);
    wob.frequency.value = 5.6; depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(9, t + .25); wob.connect(depth); wob.start(t); wob.stop(t + len + .02);
    for (const [type, cents] of [['sawtooth', -5], ['square', 6]]) { const o = osc(type, hz(m), t, len, f); o.detune.value = cents; depth.connect(o.detune); }
  };

  // play one sixteenth of the tune
  function step(n, t, mode, tick) {
    const bar = Math.floor(n / 16) % 16, i = n % 16, half = tick * 2, hot = mode === 'final';
    if (mode === 'count') { na(t, .35 + i / 24); if (i % 4 === 0) dha(t, .8); return; }
    const quiet = mode === 'menu', last = bar % 4 === 3;
    if (quiet) { if (i % 4 === 0) pluck(t, [50, 57, 62, 62][i / 4], .95); if (i === 0 || i === 6 || i === 10) dha(t, .5); if (i % 4 === 2) shake(t, .8); if (i === 12) na(t, .4); }
    else {
      if ((last ? FILL : DHA)[i] === 'x') dha(t, i % 8 ? .7 : 1); if (NA[i] === 'x' || last && i > 11) na(t, i % 4 ? .75 : 1); if (i % 8 === 4 || hot && i % 4 === 0) clap(t); if (i % 2 === 0 || hot) shake(t, i % 4 === 2 ? 1.3 : .8);
      const r = ROOT[bar]; if ([0, 3, 6, 10, 12].includes(i)) bass(t, r + (i === 10 ? 7 : i === 12 ? 12 : 0), tick * 2.4);
      if (i % 4 === 2) pluck(t, r + 24 + (i === 6 ? 7 : i === 14 ? 12 : 0), .45);
    }
    if (i % 2 === 0) { const row = TUNE[bar], k = i / 2, ch = row[k]; if (NOTE[ch]) { let len = 1; while (row[k + len] === '-') len++; const m = NOTE[ch]; pluck(t, m, quiet ? 1.6 : .75); if (!quiet && (bar >= 4 || hot)) lead(t, m, len * half * .95, 1); if (hot || bar >= 12 && !quiet) pluck(t, m + 12, .35); } }
  }

  let mode = '', timer = 0, n = 0, at = 0;
  const pump = () => { if (at < ac.currentTime - .3) at = ac.currentTime + .05; while (at < ac.currentTime + .15) { const tick = 60 / BPM[mode] / 4; step(n, at, mode, tick); n++; at += tick; } };
  return {
    step, BPM,
    get mode() { return mode; },
    set(m) { if (m === mode) return; const go = mode; mode = m; if (!m) { clearInterval(timer); timer = 0; return; } if (!(m === 'final' && go === 'race')) { n = 0; at = Math.max(ac.currentTime + .04, 0); } if (!timer) timer = setInterval(pump, 30); },
    volume(v) { bus.gain.setTargetAtTime(v, ac.currentTime, .08); },
    // a bright hit when a kite is cut; higher for each one in a chain
    hit(chain) { const t = ac.currentTime + .01, up = [0, 2, 4][Math.min(2, chain - 1)]; [62, 66, 69, 74].forEach((m, i) => pluck(t + i * .045, m + up + 12, 1.2)); dha(t, 1.2); clap(t, 1.4); lead(t + .18, 86 + up, .35, 1.3); },
    // short ending phrase
    sting(won) { const t = ac.currentTime + .05; (won ? [62, 66, 69, 74, 78, 81] : [69, 67, 66, 62]).forEach((m, i) => { pluck(t + i * .11, m, 1.1); lead(t + i * .11, m, i === (won ? 5 : 3) ? .8 : .12, 1.2); }); for (let i = 0; i < (won ? 8 : 3); i++) na(t + i * .07, .8); dha(t + (won ? .55 : .33), 1); if (won) clap(t + .55, 1.3); }
  };
}
