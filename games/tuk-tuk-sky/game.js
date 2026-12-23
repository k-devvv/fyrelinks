import * as THREE from 'three';
import { DT, makeTrack, place, crateU, newCar, stepCar, robot, ghostAt, record, GHOST_EVERY, pack, unpack, CHAI_PER_BOOST } from './sim.js';
import { tukTuk, buildWorld, flyKite, markRing } from './world.js';
import { makeMusic } from './music.js';
import { track } from './track.js';
import { newFight, stepFight, escape, target, tap, FLY, STUN, REST } from './fight.js';

const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z);
const touch = matchMedia('(pointer:coarse)').matches; document.body.classList.toggle('touch', touch);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: !touch, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);
let ratio = Math.min(devicePixelRatio, touch ? 1.5 : 2, Math.max(.75, Math.sqrt(1.25e6 / (innerWidth * innerHeight)))); renderer.setPixelRatio(ratio);
const camera = new THREE.PerspectiveCamera(62, 1, .3, 900);
const size = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
addEventListener('resize', size); size();

// ---------- world and drivers ----------
let world, T;
const me = tukTuk({ name: 'SKY 01' }), rival = tukTuk({ ghost: true });
const DRIVERS = [
  { name: 'Bunty', dodge: .2, kite: '#ff7f3f', skill: .3, pace: 1.073, lane: -2.7, s: 16, look: { body: '#1f9e8f', hood: '#ff7f3f', trim: '#ff7a2f', shirt: '#f2f2f2', name: 'BUNTY' } },
  { name: 'Pinky', dodge: .3, kite: '#ff8fb4', skill: .55, pace: 1.034, lane: 2.7, s: 16, look: { body: '#6a48b8', hood: '#ff8fb4', trim: '#ffcf33', shirt: '#ffcf33', name: 'PINKY' } },
  { name: 'Chintu', dodge: .45, kite: '#4aa8f0', skill: .8, pace: 1.041, lane: 0, s: 21, look: { body: '#2f7fd0', hood: '#f7f0dc', trim: '#e8347a', shirt: '#e8347a', name: 'CHINTU' } }].map(q => ({ ...q, mesh: tukTuk(q.look) }));
const KITES = ['#ffd23f', ...DRIVERS.map(q => q.kite)].map(c => ({ ...flyKite(c), gone: 0, vel: new THREE.Vector3() })), ring = markRing();
const TROPHY = Array.from({ length: 6 }, () => flyKite('#ffffff').kite);
const actors = [ring, ...TROPHY, ...KITES.flatMap(k => [k.kite, k.line]), me, rival, me.userData.shadow, ...DRIVERS.map(q => q.mesh)];
function loadWorld(seed) {
  if (world) { world.scene.remove(...actors, puffs); world.dispose(); }
  T = makeTrack(seed); world = buildWorld(T, touch); renderer.setClearColor(world.fog); world.scene.add(...actors, puffs);
}
const puffN = 130, puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 }), puffN); puffs.frustumCulled = false;
const puff = Array.from({ length: puffN }, () => ({ l: 0, p: V(0, 0, 0), v: V(0, 0, 0) })); let pi = 0;
const tint = new THREE.Color(), CONF = ['#ff3d6e', '#ffcf33', '#19b6a8', '#ff7a2f', '#ffffff', '#7a4fd0'];
const spray = (at, n, up, wide = 0) => { for (let i = 0; i < n; i++) { const id = pi++ % puffN, q = puff[id]; puffs.setColorAt(id, tint.set(wide ? CONF[id % 6] : '#fff3d6')); puffs.instanceColor.needsUpdate = true; q.l = 1; q.p.copy(at).add(V((Math.random() - .5) * 1.6, .2, (Math.random() - .5) * 1.6)); q.v.set((Math.random() - .5) * 5, Math.random() * up, (Math.random() - .5) * 5); if (wide) { q.v.multiplyScalar(wide); q.v.y = (Math.random() - .3) * up; } } };

// ---------- sound, made in code ----------
let ac, engine, gainE, master, music, muted = false, musicOn = true;
const store = { get(k) { try { return localStorage.getItem('tts-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('tts-' + k, v); } catch { /* private mode */ } } };
function audio() { if (ac) { ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); master = ac.createGain(); master.gain.value = muted ? 0 : .5; master.connect(ac.destination); engine = ac.createOscillator(); engine.type = 'sawtooth'; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; gainE = ac.createGain(); gainE.gain.value = 0; engine.connect(f).connect(gainE).connect(master); engine.start(); music = makeMusic(ac, master); music.volume(musicOn ? .8 : 0); tune(); }
const beep = (f1, f2, len, type = 'triangle', vol = .3) => { if (!ac || muted) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(master); o.start(); o.stop(t + len); };
// what should be playing right now
function tune() { if (music) music.set(mode === 'race' ? (car.done ? '' : count > 0 ? 'count' : car.s > T.finish * .72 ? 'final' : 'race') : 'menu'); }
const flag = (id, off, name) => { $(id).classList.toggle('off', off); $(id).setAttribute('aria-pressed', !off); $(id).title = name + (off ? ' off' : ' on'); };
const setMute = m => { muted = m; flag('mute', m, 'Sound'); if (master) master.gain.value = m ? 0 : .5; store.set('mute', m ? 1 : ''); };
const setMusic = on => { musicOn = on; flag('tune', !on, 'Music'); if (music) music.volume(on ? .8 : 0); store.set('nomusic', on ? '' : 1); };
setMute(!!store.get('mute')); setMusic(!store.get('nomusic'));
$('mute').onclick = () => { audio(); setMute(!muted); $('mute').blur(); }; $('tune').onclick = () => { audio(); setMusic(!musicOn); $('tune').blur(); };
// browsers only allow sound after the first touch or key press
for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => audio(), { once: true, capture: true });
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

// ---------- input ----------
const key = {}, press = { l: false, r: false, b: false, g: false, x: false };
const map = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'b', ArrowUp: 'g', KeyW: 'g', ArrowDown: 'd', KeyS: 'd', KeyE: 'x', KeyF: 'x', Enter: 'x', ShiftLeft: 'x', ShiftRight: 'x' };
const plain = { a: 'l', d: 'r', w: 'g', s: 'd', ' ': 'b', e: 'x', f: 'x' }, keyOf = e => map[e.code] || map[e.key] || plain[(e.key || '').toLowerCase()];
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; const k = keyOf(e); if (k && mode !== 'menu' && mode !== 'end') { key[k] = true; e.preventDefault(); } if (e.code === 'KeyR' && mode === 'race') begin(); });
addEventListener('keyup', e => { const k = keyOf(e); if (k) key[k] = false; });
addEventListener('blur', () => { for (const k in key) key[k] = false; fingers.clear(); readFingers(); });
const fingers = new Map(), PADS = { l: 'pl', r: 'pr', b: 'pb', g: 'pg', x: 'px' };
// each finger presses the button it is nearest to
function readFingers() {
  for (const k in PADS) press[k] = false; if (!fingers.size) return;
  const at = Object.entries(PADS).map(([k, id]) => { const q = $(id).getBoundingClientRect(); return [k, q.x + q.width / 2, q.y + q.height / 2]; });
  for (const [x, y] of fingers.values()) press[at.reduce((m, p) => Math.hypot(p[1] - x, p[2] - y) < Math.hypot(m[1] - x, m[2] - y) ? p : m)[0]] = true;
}
for (const t of ['pointerdown', 'pointermove']) $('pads').addEventListener(t, e => { if (t === 'pointerdown' || fingers.has(e.pointerId)) { fingers.set(e.pointerId, [e.clientX, e.clientY]); readFingers(); } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { fingers.delete(e.pointerId); readFingers(); });

// mouse or finger on the road: hold to go, slide left or right to steer
let drag = null; const cv = renderer.domElement, slide = e => Math.max(-1, Math.min(1, (e.clientX / innerWidth - .5) * 4));
cv.addEventListener('pointerdown', e => { window.focus(); if (mode !== 'race') return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* gone already */ } drag = slide(e); });
cv.addEventListener('pointermove', e => { if (drag !== null) drag = slide(e); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, () => { drag = null; });

// ---------- game flow ----------
let mode = 'menu', car, foe, foeName, ghostRec, tick, count, foeTime, steer = 0, challenge = null, bigT = 0, last = null;
const day = new Date(), today = day.getFullYear() * 1e4 + (day.getMonth() + 1) * 100 + day.getDate();
const say = (t, s = 1) => { $('big').textContent = t; bigT = s; };
const best = seed => { const c = store.get('best3-' + seed); return c && unpack(c); };
const setFoe = seed => { const b = best(seed); if (challenge && challenge.seed === seed) [foe, foeTime, foeName] = [challenge.ghost, challenge.time, challenge.name]; else if (b) [foe, foeTime, foeName] = [b.ghost, b.time, 'your best']; else foe = foeTime = foeName = null; };
function show(m) { mode = m; $('help').hidden = $('friend').hidden = true; if (world) world.light(m === 'menu'); $('menu').hidden = m !== 'menu'; $('end').hidden = m !== 'end'; $('hud').hidden = m === 'menu' || m === 'end'; $('quit').hidden = $('hud').hidden; $('pads').classList.toggle('on', !$('hud').hidden); }
function open(seed) { audio(); if (!T || T.seed !== seed) loadWorld(seed); begin(); }
function begin() { drag = null; setFoe(T.seed); car = newCar(); car.human = true; car.chai = 3; won.length = 0; slowT = shake = 0; car.y = place(T, 12, 0).y; grid(); fight = newFight(T, [{ c: car, human: true, dodge: 0 }, ...DRIVERS.map(q => ({ c: q.car, dodge: q.dodge }))]); noteT = 0; ghostRec = []; tick = 0; count = 2.4; steer = 0; fingers.clear(); readFingers(); if (document.activeElement) document.activeElement.blur(); window.focus(); resetProps(); show('race'); tune(); snapCam = true; rank = 4; $('gap').textContent = foe ? 'Racing ' + foeName : 'Catch Bunty, Pinky and Chintu'; say('3', .8); }
let slowT = 0, shake = 0; const won = [];
let rank = 4, knock = 0, fight, held = false, note = '', noteT = 0;
const tell = (t, s = 1.6) => { note = t; noteT = s; };
function grid() { for (const q of DRIVERS) { const c = q.car = newCar(); c.s = q.s; c.u = q.lane; c.pace = q.pace; c.y = place(T, c.s, 0).y; q.was = null; } fight = null; ring.visible = false; KITES.forEach(k => { k.gone = 0; k.fresh = true; }); }
const ORD = ['1st', '2nd', '3rd', '4th'];
function driveRivals() {
  if (knock > 0) knock--;
  for (const q of DRIVERS) {
    const c = q.car, gap = c.s - car.s; q.was = { s: c.s, u: c.u, y: c.y, uv: c.uv }; c.pace = q.pace * (gap > 45 ? .97 : gap < -18 ? 1.2 : 1);
    const r = robot(T, c, q.skill, escape(fight, DRIVERS.indexOf(q) + 1) ?? q.lane); stepCar(T, c, r.steer, r.boost);
    const du = car.u - c.u; if (car.done || Math.abs(gap) > 2.9 || Math.abs(du) > 1.75 || Math.abs(car.y - c.y) > 1.5) continue;
    const sd = Math.sign(du) || 1; car.uv += sd * 1.5; c.uv -= sd * 1.5; if (Math.abs(du) < 1.2) { if (gap > 0) car.v = Math.min(car.v, c.v * .97); else c.v = Math.min(c.v, car.v * .97); }
    if (!knock) { knock = 25; beep(170, 80, .12, 'square', .2); spray(me.position, 4, 3); }
  }
  stepFight(fight);
  const who = i => i ? DRIVERS[i - 1].name : 'You';
  for (const e of fight.ev.splice(0)) {
    const mine = e.from === 0, atMe = e.to === 0, spot = i => i ? DRIVERS[i - 1].mesh.position : me.position, btn = touch ? 'Cut' : 'E';
    if (e.type === 'fire') { if (mine) { tell(`Pench with ${who(e.to)}! ${touch ? 'Tap Cut' : 'Press E'} when the ring closes`, 1.3); beep(400, 1100, .3, 'sine'); } if (atMe) { tell(`${who(e.from)} attacks! Hit ${btn} as the ring closes, or steer away`, 1.4); beep(880, 880, .1, 'square', .2); setTimeout(() => beep(880, 880, .1, 'square', .2), 180); } }
    else if (e.type === 'cut') {
      const k = KITES[e.to]; k.gone = 4; k.vel.set((Math.random() - .5) * 10, 9, -5);
      if (mine) {
        say(e.chain > 2 ? 'Triple cut!' : e.chain > 1 ? 'Double cut!' : e.counter ? 'Counter cut!' : 'Kai po che!', 1.5); tell(e.best ? `Perfect! ${who(e.to)} is out of the way. +1 chai` : `You cut ${who(e.to)}'s kite. Speed burst!`, 1.8);
        won.push(DRIVERS[e.to - 1].kite); spray(k.kite.position, 45, 16, 3.2); spray(spot(e.to), 30, 12, 2.4); if (music) music.hit(e.chain); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate([30, 30, 60]);
        if (!calm) { slowT = .42; shake = .5; } const fl = $('flash'); fl.className = ''; void fl.offsetWidth; fl.className = e.best ? 'best' : 'go';
      } else if (atMe) { say('Your kite is cut!', 1.3); tell(`${who(e.from)} cut your kite`); won.pop(); beep(300, 90, .45, 'sawtooth'); if (!calm) shake = .6; spray(me.position, 20, 9, 1.6); } else spray(spot(e.to), 14, 9, 1.5);
    }
    else if (e.type === 'slip') { tell(e.early ? 'Too early! The kite slipped' : 'Too late! The kite slipped', 1.4); beep(420, 200, .2); }
    else if (e.type === 'fumble') { tell('Missed! Steer away!', .8); beep(300, 220, .12); }
    else if (e.type === 'miss') { if (atMe) { say('Dodged!', .9); car.chai = Math.min(9, car.chai + 1); tell('Dodged! +1 chai'); beep(600, 900, .2); } }
    else if (e.type === 'tow' && mine) { tell('Slipstream! Steer out to pass', 1.2); beep(300, 700, .3, 'sine', .2); }
  }
  rank = 1 + DRIVERS.filter(q => q.car.done && car.done ? q.car.t < car.t : q.car.s > car.s).length;
}
function resetProps() { world.chai.forEach(c => c.visible = true); world.crates.forEach(c => c.visible = true); world.spools.forEach(c => c.visible = true); }
function menu() {
  won.length = 0; grid(); show('menu'); car = newCar(); car.s = 25;
  // line up for the title picture, you in front
  [[20.5, -3.1], [20.5, 3.1], [16.5, 0]].forEach(([s, u], i) => { const c = DRIVERS[i].car; c.s = s; c.u = u; c.y = place(T, s, 0).y; }); tune();
  car.y = place(T, 25, 0).y; tick = 0; resetProps(); snapCam = true; }
const cap = t => t[0].toUpperCase() + t.slice(1);
const fmt = t => t.toFixed(2);
function finish() {
  record(T, car, ghostRec); const won = foe ? car.t < foeTime : rank === 1, old = best(T.seed), rec = !old || car.t < old.time;
  last = { seed: T.seed, time: car.t, ghost: ghostRec }; if (rec) store.set('best3-' + T.seed, pack(T.seed, car.t, 'You', ghostRec));
  $('et').textContent = fmt(car.t) + ' seconds'; $('em').textContent = `You came ${ORD[rank - 1]} of 4.` + (foe ? (won ? ` You beat ${foeName} by ` : ` ${cap(foeName)} was faster by `) + fmt(Math.abs(car.t - foeTime)) + 's.' : '') + (car.cuts ? ` You cut ${car.cuts} kite${car.cuts > 1 ? 's' : ''}.` : '') + (car.falls ? ` You fell ${car.falls} time${car.falls > 1 ? 's' : ''}.` : ' You never fell off.');
  $('who').value = store.get('name') || ''; $('smsg').textContent = ''; $('out').hidden = true; tune(); track('game_finish', { won: won ? 1 : 0 }); if (music) music.sting(won); setTimeout(() => { if (mode === 'race' && car.done) { show('end'); tune(); } }, 1700);
}
$('daily').onclick = () => open(today); $('rand').onclick = () => open(1 + Math.random() * 4e9 >>> 0);
$('again').onclick = () => open(T.seed); $('home').onclick = $('quit').onclick = menu;
const loadCode = txt => { const c = unpack(txt); if (!c) return false; challenge = c; return true; };
const card = id => { const open = $(id).hidden; $('help').hidden = $('friend').hidden = true; $(id).hidden = !open; $('menu').classList.toggle('dim', open); };
$('how').onclick = () => card('help'); $('mate').onclick = () => { card('friend'); $('code').focus(); }; document.querySelectorAll('.close').forEach(b => b.onclick = () => { $('help').hidden = $('friend').hidden = true; $('menu').classList.remove('dim'); });
$('load').onclick = () => { if (loadCode($('code').value)) { $('cmsg').textContent = ''; open(challenge.seed); } else $('cmsg').textContent = 'That code does not work. Copy the whole thing and try again.'; };
$('share').onclick = async () => {
  const nm = $('who').value.trim() || 'Player'; store.set('name', nm); const code = pack(last.seed, last.time, nm, last.ghost);
  const own = window.top === window && location.protocol.startsWith('http'), text = own ? location.href.split('#')[0] + '#' + code : code;
  $('out').value = text; try { await navigator.clipboard.writeText(text); $('smsg').textContent = own ? 'Link copied. Send it to a friend to race your ghost.' : 'Code copied. Your friend pastes it on the menu to race your ghost.'; } catch { $('out').hidden = false; $('out').select(); $('smsg').textContent = 'Copy the text below and send it.'; }
};

// ---------- drawing ----------
let duel = null, snapCam = true, look = V(0, 0, 0), roll = 0, kick = 0, menuT = 0; const P = {}, Q = {}, tmp = V(0, 0, 0), want = V(0, 0, 0), dm = new THREE.Object3D();
function pose(g, s, u, y, uv, v, air, dt) {
  place(T, s, u, P); const a = place(T, s + 1.2, u, Q).y - place(T, s - 1.2, u, Q).y; g.position.set(P.x, y, P.z);
  const b = g.userData.body, k = 1 - Math.exp(-10 * dt); g.rotation.order = 'YXZ'; g.rotation.y = -P.th - uv * .035;
  g.rotation.x += ((air ? .1 : Math.atan2(a, 2.4)) - g.rotation.x) * k; b.rotation.z += (uv * .018 - b.rotation.z) * k; b.position.y = air || calm ? 0 : Math.sin(s * 1.7) * .025;
  g.userData.wheels.forEach(w => w.rotation.x -= v * dt / .36);
}
let was = null, mix = 1; const view = {}, cam = { u: 0, y: 0, lu: 0, ly: 0 };
function draw(dt, now) {
  const c = Object.assign(view, car); if (was && Math.abs(was.s - car.s) < 3) for (const k of ['s', 'u', 'y', 'uv', 't']) c[k] = was[k] + (car[k] - was[k]) * mix; pose(me, c.s, c.u, c.y, c.uv, c.v, c.air > .06, dt);
  const j = Math.min(T.n - 2, Math.floor(c.s)), sh = me.userData.shadow, over = T.road[j] && Math.abs(c.u) < T.w[j] / 2; sh.visible = !!over && !world.sun.castShadow; place(T, c.s, c.u, Q); sh.position.set(Q.x, Q.y + .06, Q.z);
  rival.visible = mode === 'race' && !!foe; if (rival.visible) { const g = ghostAt(foe, c.t); pose(rival, g[0], g[1], place(T, g[0], 0, Q).y + g[2], 0, 30, false, dt); if (g[0] < c.s - 2 || Math.abs(g[0] - c.s) < 2.5 && Math.abs(g[1] - c.u) < 1.5) rival.visible = false; }
  for (const q of DRIVERS) { const a = q.was, b = q.car, k = a && Math.abs(a.s - b.s) < 3 ? mix : 1, f = n => k < 1 ? a[n] + (b[n] - a[n]) * k : b[n]; pose(q.mesh, f('s'), f('u'), f('y'), f('uv'), b.v, b.air > .06, dt); }
  // every driver flies a kite; an attack sends it at the target, a cut sets it free
  KITES.forEach((k, i) => {
    const q = i ? DRIVERS[i - 1].car : car, g = i ? DRIVERS[i - 1].mesh : me, b = g.userData.body, w = now * 1.6 + i * 2, shot = fight && fight.shots.find(n => n.from === i); b.rotation.y = q.stun > 0 ? (i ? Math.max(0, 1 - q.stun / .9) * Math.PI * 2 : Math.sin(q.stun * 15) * .55 * Math.min(1, q.stun)) : 0;
    const sn = Math.sin(-g.rotation.y), cs = Math.cos(-g.rotation.y), side = i ? 2.2 * (i % 2 ? -1 : 1) : 3.2; const ahead = mode === 'menu' ? -5 : 5; let tx = g.position.x + sn * ahead + cs * side, ty = g.position.y + (mode === 'menu' ? 6 + i * .5 : 6.6), tz = g.position.z - cs * ahead + sn * side, f = k.fresh ? 1 : 1 - Math.exp(-14 * dt);
    if (k.gone > 0) { k.gone -= dt; k.kite.position.addScaledVector(k.vel, dt); k.kite.rotation.z += dt * 5; k.line.visible = false; k.kite.visible = k.gone > 2; if (k.gone <= 0) k.fresh = true; return; }
    if (shot) { const v = KITES[shot.to].kite.position, p = Math.min(1, shot.t / (FLY * .55)), e = p * p * (3 - 2 * p), o = shot.t * 11, rad = 2.6 - 1.7 * Math.min(1, shot.t / FLY); tx += (v.x + Math.cos(o) * rad - tx) * e; ty += (v.y + Math.sin(o) * rad - ty) * e; tz += (v.z - tz) * e; f = 1; if (p === 1 && tick % 4 === 0) spray(v, 1, 5, 1.4); }
    k.fresh = false; k.kite.visible = k.line.visible = mode !== 'end' || !i; want.set(tx + Math.sin(w) * .5, ty + Math.sin(w * 1.4) * .35, tz); k.kite.position.lerp(want, f);
    k.kite.rotation.set(-.3, g.rotation.y, Math.sin(w * 1.2) * .3 + (shot ? now * 14 : 0)); k.kite.scale.setScalar(shot ? 1.15 : .8); k.set(g.position.x, g.position.y + 2.3, g.position.z);
  });
  // kites you have cut hang on your own string as trophies
  TROPHY.forEach((t, i) => { t.visible = mode === 'race' && i < won.length && KITES[0].kite.visible; if (!t.visible) return; const f = (i + 1) / (Math.min(6, won.length) + 1), a = me.position, b = KITES[0].kite.position; t.position.set(a.x + (b.x - a.x) * f, a.y + 2.3 + (b.y - a.y - 2.3) * f, a.z + (b.z - a.z) * f); t.rotation.set(-.3, me.rotation.y, Math.sin(now * 3 + i) * .4); t.scale.setScalar(.36); t.material.color.set(won[i]); t.material.emissive.set(won[i]); });
  const hot = mode === 'race' && fight && (fight.shots.find(q => q.to === 0) || fight.shots.find(q => q.from === 0)); ring.visible = !!hot && hot.to === 0;
  if (ring.visible) { place(T, c.s, hot.mark, Q); ring.position.set(Q.x, Q.y + .08, Q.z); ring.rotation.set(-Math.PI / 2, 0, 0); ring.scale.setScalar(1.7 - hot.t / FLY * .7); }
  duel = hot || null;
  world.spools.forEach((g, i) => { g.visible = !car.gotK.has(i); g.rotation.y = now * 2 + i; g.position.y = g.userData.y + (calm ? 0 : Math.sin(now * 3 + i) * .15); });
  T.crates.forEach((q, i) => { const g = world.crates[i]; place(T, q.s, crateU(q, c.t), Q); g.position.set(Q.x, Q.y, Q.z); g.rotation.y = -Q.th; g.visible = !c.hit.has(i); });
  world.chai.forEach((g, i) => { g.visible = !c.got.has(i); g.rotation.y = now * 1.8 + i; g.position.y = g.userData.y + (calm ? 0 : Math.sin(now * 3 + i) * .12); });
  puff.forEach((q, i) => { q.l = Math.max(0, q.l - dt * 1.9); q.p.addScaledVector(q.v, dt); dm.position.copy(q.p); dm.scale.setScalar(q.l * .42); dm.updateMatrix(); puffs.setMatrixAt(i, dm.matrix); }); puffs.instanceMatrix.needsUpdate = true;
  const tall = innerHeight > innerWidth; kick += ((c.boost > 0 ? 1 : c.tow > 0 ? .4 : 0) - kick) * (1 - Math.exp(-6 * dt));
  if (mode === 'menu') { menuT += dt; const a = .5 + (calm ? 0 : Math.sin(menuT * .22) * .12), R = tall ? 10.5 : 8.8; place(T, c.s, 0, P); const fx = Math.sin(P.th + a), fz = -Math.cos(P.th + a), rx = -fz, rz = fx, off = tall ? 0 : 2.7; want.set(P.x + fx * R, c.y + 1.7, P.z + fz * R); tmp.set(P.x + rx * off, c.y + (tall ? 2.1 : 2.6), P.z + rz * off); }
  else if (mode === 'end') { menuT += dt; const a = 2.6 + (calm ? 0 : Math.sin(menuT * .16) * .3); place(T, c.s, c.u, P); want.set(P.x + Math.sin(P.th + a) * 9, c.y + 4.2, P.z - Math.cos(P.th + a) * 9); tmp.set(P.x, c.y + (tall ? -1.6 : 1.4), P.z); if (!tall) { tmp.x += Math.cos(P.th + a) * 2.6; tmp.z += Math.sin(P.th + a) * 2.6; } }
  if (mode === 'race') {
    // the camera keeps a fixed distance and only its sideways and up-down motion is softened, so it never judders
    const back = tall ? 10.5 : 8.6, e = k => snapCam ? 1 : 1 - Math.exp(-k * dt); place(T, Math.max(1, c.s - back), 0, P); place(T, c.s + 13, 0, Q);
    cam.u += (c.u * .75 - cam.u) * e(12); cam.lu += (c.u * .65 - cam.lu) * e(14); cam.y += (Math.max(c.y, P.y - 4) + (tall ? 5 : 3.9) - cam.y) * e(12); cam.ly += (c.y * .7 + Q.y * .3 + 1.1 - cam.ly) * e(12);
    place(T, Math.max(1, c.s - back), cam.u, P); place(T, c.s + 13, cam.lu, Q); camera.position.set(P.x, cam.y, P.z); look.set(Q.x, cam.ly, Q.z);
  } else { const f = snapCam ? 1 : 1 - Math.exp(-5 * dt); camera.position.lerp(want, f); look.lerp(tmp, f); }
  if (shake > 0) { shake = Math.max(0, shake - dt * 1.4); camera.position.x += (Math.random() - .5) * shake * .7; camera.position.y += (Math.random() - .5) * shake * .7; }
  snapCam = false; camera.lookAt(look);
  // the closing ring you time your strike with
  const aim = $('aim'); aim.hidden = !duel; if (duel) { camera.updateMatrixWorld(); tmp.copy(KITES[duel.to].kite.position).project(camera); const x = Math.max(.16, Math.min(.84, tmp.x / 2 + .5)), y = Math.max(.24, Math.min(.5, .5 - tmp.y / 2)), left = FLY - duel.t; aim.style.transform = `translate(${x * innerWidth}px,${y * innerHeight}px)`; aim.className = (duel.to === 0 ? 'bad' : '') + (Math.abs(left) < .15 * duel.wide ? ' now' : ''); $('close').style.transform = `scale(${Math.max(.72, 1 + left * 2.1)})`; }
  const fov = (tall ? 70 : 60) + (calm ? 0 : kick * 13); if (Math.abs(camera.fov - fov) > .05) { camera.fov = fov; camera.updateProjectionMatrix(); }
  world.animate(now, camera.position, me.position.x + (look.x - camera.position.x) * .9, me.position.y, me.position.z + (look.z - camera.position.z) * .9, calm); renderer.render(world.scene, camera);
}
let hudKey = '';
function hud() {
  $('time').textContent = fmt(car.t); $('speed').textContent = Math.round(car.v * 3.6) + ' km/h'; $('me').style.left = Math.min(100, car.s / T.finish * 100) + '%';
  $('gd').hidden = !foe; if (foe) $('gd').style.left = Math.min(100, ghostAt(foe, car.t)[0] / T.finish * 100) + '%';
  DRIVERS.forEach((q, i) => $('d' + i).style.left = Math.min(100, q.car.s / T.finish * 100) + '%'); $('rank').firstChild.textContent = ORD[rank - 1];
  const aim = fight && !car.done ? target(fight, 0) : -1, up = car.cool <= 0, kt = duel ? touch ? 'Tap as it closes' : 'Press as it closes' : !up ? 'Kite rising' : aim > 0 ? `Cut ${DRIVERS[aim - 1].name}` : 'Get closer'; $('px').className = duel ? 'hit' : up && aim > 0 ? 'on' : '';
  if ($('kt').textContent !== kt) $('kt').textContent = kt; $('kite').className = duel ? 'duel' : up && aim > 0 ? 'go' : ''; $('kite').style.setProperty('--p', up ? 1 : 1 - car.cool / REST);
  $('pb').className = $('chai').className = car.boost > 0 ? 'fire' : car.chai >= CHAI_PER_BOOST ? 'go' : '';
  if (noteT > 0 && !car.done) { noteT -= 1 / 60; if ($('gap').textContent !== note) $('gap').textContent = note; }
  else if (count <= 0 && !car.done && tick % 12 === 0) { const o = DRIVERS.map(q => [q.name, Math.round(q.car.s - car.s)]), up = o.filter(q => q[1] > 0).sort((a, b) => a[1] - b[1])[0], back = o.filter(q => q[1] <= 0).sort((a, b) => b[1] - a[1])[0]; $('gap').textContent = up ? `${up[0]} is ${up[1]} m ahead` : `${back[0]} is ${-back[1]} m behind`; }
  const k = car.chai + ''; if (k !== hudKey) { hudKey = k; $('chai').innerHTML = `<kbd>Space</kbd><em>Boost</em>` + Array.from({ length: 3 }, (_, i) => `<b class="${car.chai > i ? 'on' : ''}"></b>`).join('') + (car.chai > 3 ? `<i>+${car.chai - 3}</i>` : ''); }
}
let prev = 0, acc = 0, slow = 0, seen = 0;
function frame(ms) {
  requestAnimationFrame(frame); const raw = Math.min(.1, (ms - prev) / 1000 || 0); prev = ms; acc += raw * (slowT > 0 ? .3 : 1); slowT = Math.max(0, slowT - raw);
  // lower the resolution if the device struggles
  if (mode === 'race' && raw > 0) { seen++; if (raw > 1 / 50) slow++; if (seen > 60) { if (slow > 25 && ratio <= .75 && world.sun.castShadow) world.sun.castShadow = false; if (slow > 25 && ratio > .75) { ratio = Math.max(.75, ratio * .8); renderer.setPixelRatio(ratio); size(); } seen = slow = 0; } }
  while (acc >= DT) { acc -= DT; was = { s: car.s, u: car.u, y: car.y, uv: car.uv, t: car.t }; update(); }
  mix = acc / DT;
  if (bigT > 0) { bigT -= raw; if (bigT <= 0) $('big').textContent = ''; }
  draw(raw, ms / 1000); if (mode === 'race') hud();
  if (mode === 'race' && !car.done && count <= 0) tune();
  if (gainE) { gainE.gain.value += ((mode === 'race' && !car.done ? .1 : 0) - gainE.gain.value) * .1; engine.frequency.value = 45 + car.v * 2.6 + (car.air > .1 ? 35 : 0); }
}
function update() {
  if (mode === 'menu') { return; }
  if (mode !== 'race') return;
  if (count > 0) { const b = Math.ceil(count / .8); count -= DT; const n = Math.ceil(count / .8); if (n !== b) { if (n > 0) { say(n + '', .8); beep(330, 330, .12); } else { say('Chalo!', .8); track('game_start'); tune(); tell(touch ? 'Boost is ready! Tap Boost' : 'Boost is ready! Press Space', 3); beep(660, 660, .3); } } return; }
  const to = { gas: key.d ? -1 : key.g || press.g || drag !== null ? 1 : 0, steer: (key.r || press.r ? 1 : 0) - (key.l || press.l ? 1 : 0) || drag || 0, boost: key.b || press.b };
  steer = steer + (to.steer - steer) * .45; const was = car.done;
  if (!car.done && tick % GHOST_EVERY === 0) record(T, car, ghostRec); tick++; stepCar(T, car, steer, to.boost, to.gas); if (!to.gas && car.v < 3 && tick > 30 && !car.done) say(touch ? 'Hold Go to drive' : document.hasFocus() ? 'Hold the up arrow to drive' : 'Click here, then hold the up arrow', .2);
  const x = key.x || press.x; if (x && !held && fight && !car.done && tap(fight, 0) === 'none') tell(car.cool > 0 ? 'Kite is still rising' : 'No one in reach. Get closer!', 1.2); held = x;
  for (const e of car.ev) {
    if (e === 'spool') { beep(500, 1000, .2); tell('Sharp string! The next duel is easier', 2);} else if (e === 'near') { tell('Close one! +1 chai'); beep(900, 1300, .12, 'sine'); }
    if (e === 'chai') { beep(700 + car.chai * 60, 1100 + car.chai * 60, .12, 'sine'); if (car.chai === 3) tell(touch ? 'Boost ready! Tap Boost' : 'Boost ready! Press Space', 1.8); } else if (e === 'boost') { beep(180, 620, .5, 'sawtooth', .2); spray(me.position, 10, 4); }
    else if (e === 'hit') { beep(150, 50, .3, 'square'); spray(me.position, 14, 8); say('Oof!', .7); } else if (e === 'bump') { beep(120, 70, .14, 'square', .2); spray(me.position, 5, 3); } else if (e === 'land') { beep(110, 60, .12); spray(me.position, 6, 3); } else if (e === 'fall') { snapCam = true; say('Back on the road', .9); beep(400, 90, .5); }
  }
  if ((car.boost > 0 || car.scrape || car.tow > 0) && tick % 3 === 0) spray(me.position, 1, 2); driveRivals(); if (car.done && !was) { say('Finish!', 1.2); finish(); }
}

// ---------- start ----------
if (location.hash.length > 60 && loadCode(location.hash)) { $('intro').textContent = `${challenge.name} finished this track in ${fmt(challenge.time)} seconds. Can you beat that?`; $('daily').textContent = `Race ${challenge.name}`; $('daily').onclick = () => open(challenge.seed); }
loadWorld(challenge ? challenge.seed : today); menu(); window.ready = true;
window.tts = { get car() { return car; }, get mode() { return mode; }, get last() { return last; }, info: () => renderer.info.render, load: loadWorld, get ratio() { return ratio; }, get T() { return T; }, get music() { return music; }, makeMusic, get fight() { return fight; }, get cars() { return DRIVERS.map(q => q.car); }, bench(n) { const g = renderer.getContext(), t = performance.now(); for (let i = 0; i < n; i++) { draw(DT, i / 60); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); } return (performance.now() - t) / n; }, skip(n) { for (let i = 0; i < n; i++) update(); draw(DT, 0); hud(); } };
requestAnimationFrame(frame);
