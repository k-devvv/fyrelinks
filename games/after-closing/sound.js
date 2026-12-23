// Real recordings, cut by audio-src/bake.py. Mannequin sounds come from where the mannequin stands.
const NAMES = ['step0', 'step1', 'step2', 'step3', 'step4', 'drag0', 'drag1', 'drag2', 'drag3', 'breath', 'winded', 'spot', 'scare', 'dread', 'room', 'eerie', 'dark', 'lit', 'keys', 'power', 'shutter', 'stop', 'heart', 'outside'];
const raw = NAMES.map(n => fetch(`s/${n}.mp3`).then(r => { if (!r.ok) throw new Error(`${n} ${r.status}`); return r.arrayBuffer(); }).catch(e => (console.error('sound', e.message), null)));
export function createSound() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), out = A.createDynamicsCompressor(), master = A.createGain(); out.threshold.value = -10; out.ratio.value = 6; master.gain.value = 0.85; master.connect(out); out.connect(A.destination);
  // The room's echo: short, dark, tiled.
  const ir = A.createBuffer(2, A.sampleRate * 1.1, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const k = i / d.length; l += (Math.random() * 2 - 1 - l) * (0.55 - 0.45 * k); d[i] = l * Math.pow(1 - k, 4.5); } }
  const hall = A.createConvolver(), wet = A.createGain(); hall.buffer = ir; wet.gain.value = 0.3; hall.connect(wet); wet.connect(master);
  const B = {}, loops = {}, last = {};
  const play = (n, { pos, v = 1, r = 1, at = 0 } = {}) => { if (!B[n]) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = B[n]; s.playbackRate.value = r; g.gain.value = v; s.connect(g); let o = g;
    if (pos) { const p = A.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 1.3; p.rolloffFactor = 1.1; p.positionX.value = pos.x; p.positionY.value = pos.y ?? 0.1; p.positionZ.value = pos.z; g.connect(p); o = p; }
    o.connect(master); o.connect(hall); s.start(A.currentTime + at); return s; };
  const pick = (n, k) => { let i; do i = Math.floor(Math.random() * k); while (i === last[n]); last[n] = i; return n + i; }, vary = d => 1 + (Math.random() * 2 - 1) * d;
  const bed = (n, v, r = 1) => { if (!B[n]) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = B[n]; s.loop = true; s.loopStart = 0.12; s.loopEnd = 0.12 + LEN[n]; s.playbackRate.value = r; g.gain.value = v; s.connect(g); g.connect(master); if (n === 'dread' || n === 'shutter') g.connect(hall); s.start(0, 0.12); loops[n] = { s, g }; };
  const LEN = { room: 10.8, eerie: 17.5, dread: 2.5, shutter: 4 }, level = (n, v, t) => loops[n]?.g.gain.setTargetAtTime(v, A.currentTime, t);
  const ready = Promise.all(NAMES.map(async (n, i) => { const b = await raw[i]; if (b) B[n] = await A.decodeAudioData(b.slice(0)); })).then(() => { bed('room', 0.3); bed('eerie', 0.16); bed('dread', 0); bed('shutter', 0); if (s.want) level('shutter', 0.5, 0.05); });
  let beat = 0; const s = {
    A, B, loops, bus: out, ready, want: false, resume: () => A.resume(), pause: () => A.suspend(),
    listen(p, yaw, near, dt) { if (s.done) return; const L = A.listener, x = -Math.sin(yaw), z = -Math.cos(yaw); if (L.positionX) { L.positionX.value = p.x; L.positionY.value = 1.6; L.positionZ.value = p.z; L.forwardX.value = x; L.forwardY.value = 0; L.forwardZ.value = z; } else { L.setPosition(p.x, 1.6, p.z); L.setOrientation(x, 0, z, 0, 1, 0); }
      const k = Math.max(0, 1 - near / 4.5); level('dread', k * k * 0.5, 0.5); level('room', 0.3 - k * 0.14, 0.6); beat -= dt; if (k > 0.2 && beat <= 0) { beat = 1.1 - k * 0.45; play('heart', { v: 0.7 * k }); } },
    step(run) { play(pick('step', 5), { v: (run ? 0.6 : 0.36) * vary(0.15), r: vary(0.07) }); },
    scrape(p) { play(pick('drag', 4), { pos: { x: p.x, z: p.z }, v: 0.8 * vary(0.2), r: vary(0.08) }); },
    breath(p) { play('breath', { pos: { x: p.x, y: 1.6, z: p.z }, v: 0.5, r: vary(0.05) }); },
    spot(d) { play('spot', { v: 0.75 * Math.min(1, 1.6 / d), r: vary(0.03) }); },
    key() { play('keys', { v: 0.4 }); }, click() { play('lit', { v: 0.4 }); }, dark() { play('dark', { v: 0.6 }); }, winded() { play('winded', { v: 0.4 }); }, power() { play('power', { v: 0.9 }); },
    shutter(on) { if (on === s.want) return; s.want = on; level('shutter', on ? 0.5 : 0, on ? 0.12 : 0.05); if (!on) play('stop', { v: 0.7 }); },
    hush() { s.want = false; level('shutter', 0, 0.05); level('dread', 0, 0.1); },
    scream() { s.done = true; s.hush(); level('room', 0, 0.02); level('eerie', 0, 0.02); play('scare', { v: 0.95 }); },
    begin() { s.done = false; s.hush(); level('room', 0.3, 0.5); level('eerie', 0.16, 0.5); },
    out() { s.done = true; s.hush(); level('eerie', 0, 0.8); play('outside', { v: 0.7 }); },
  }; return s;
}
