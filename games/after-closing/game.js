import * as THREE from 'three';
import { createSim, step, target, DT, EYE, BOXES, ROOM, FUSE } from './sim.js';
import { createWorld, DRESS } from './world.js';
import { createSound } from './sound.js';
const $ = id => document.getElementById(id), store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* blocked */ } } };
const touch = matchMedia('(pointer: coarse)').matches, LEVELS = { low: { px: 0.7, sh: 512, aa: 0, mirror: 0.5 }, medium: { px: 1, sh: 1024, aa: 2, mirror: 1 }, high: { px: 1.75, sh: 2048, aa: 4, mirror: 1 } };
let level = store.get('ac-quality'); const auto = !LEVELS[level]; if (auto) level = touch ? 'low' : 'medium';
const canvas = $('c'), R = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: false });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.info.autoReset = false;
const cam = new THREE.PerspectiveCamera(68, 1, 0.05, 40); cam.rotation.order = 'YXZ';
// The picture is drawn in HDR, then graded once: lens fringe, bloom-free tone curve, vignette, film grain.
let rt; const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms: { m: { value: null }, t: { value: 0 }, fear: { value: 0 }, fade: { value: 0 }, asp: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D m;uniform float t,fear,fade,asp;varying vec2 u;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=u-.5;float r=dot(d*vec2(min(asp,1.6),1.),d*vec2(min(asp,1.6),1.));vec2 s=d*r*(.012+fear*.03);
vec3 c=vec3(texture2D(m,u-s).r,texture2D(m,u).g,texture2D(m,u+s).b);float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(1.,.93,.88),.12+fear*.3);
c*=1.-smoothstep(.1,.75+.1*(1.-fear),r)*.85;c=aces(c*1.05);c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
c+=(h(gl_FragCoord.xy+fract(t)*91.7)-.5)*(.045+fear*.03);gl_FragColor=vec4(c*(1.-fade),1.);}` })), post = new THREE.Scene(), pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; post.add(quad);
let tick = false, reach = 4, W = null, S = null, snd = null, mode = 'load', yaw = 0, pitch = 0, acc = 0, last = 0, bob = 0, torchDir = new THREE.Vector3(0, 0, -1), endT = 0, fear = 0, fade = 1, titleT = 0, hintT = 0, sens = 1, slow = 0, frames = 0;
const keys = new Set(), stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0 }; let useHeld = false, tap = false, locked = false, everLocked = false, drag = false;

function resize() {
  const q = LEVELS[level], w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio, q.px)); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 78 : 66; cam.updateProjectionMatrix();
  const s = R.getDrawingBufferSize(new THREE.Vector2()); rt?.dispose(); rt = new THREE.WebGLRenderTarget(s.x, s.y, { type: THREE.HalfFloatType, samples: q.aa }); quad.material.uniforms.m.value = rt.texture; quad.material.uniforms.asp.value = w / h;
  if (W) { W.dust.material.uniforms.px.value = s.y / 700; if (W.torch.shadow.mapSize.x !== q.sh) { W.torch.shadow.mapSize.setScalar(q.sh); W.torch.shadow.map?.dispose(); W.torch.shadow.map = null; } W.mirror.getRenderTarget().setSize(Math.round(1024 * q.mirror), Math.round(940 * q.mirror)); }
  for (const b of document.querySelectorAll('[data-q]')) b.setAttribute('aria-pressed', b.dataset.q === level);
}
function setLevel(l, keep = true) { level = l; if (keep) store.set('ac-quality', l); resize(); }
addEventListener('resize', resize); for (const b of document.querySelectorAll('[data-q]')) b.onclick = () => setLevel(b.dataset.q);

function show(id) { for (const e of ['title', 'pause', 'end']) $(e).hidden = e !== id; $('hud').hidden = id !== null; document.body.classList.toggle('play', id === null); }
function say(t, s = 4) { $('msg').textContent = t; $('msg').classList.add('on'); hintT = s; }
const goal = () => ['Find the keys to the fuse box', 'Take the keys to the fuse box, back wall by the mirror', 'Get out through the shutter'][S.stage];
function lock() { if (touch || drag || !canvas.requestPointerLock) { if (!touch) drag = true; return; } try { const p = canvas.requestPointerLock(); p?.catch?.(() => { if (!everLocked) { drag = true; say('Hold the mouse button and move to look around', 5); } }); } catch { drag = true; } }
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === canvas; if (locked) everLocked = true; else if (mode === 'play') pause(); });
function start() {
  snd ??= createSound(); snd.resume(); snd.begin(); S = createSim((Math.random() * 1e9) | 0); yaw = 0; pitch = -0.04; acc = 0; fear = 0; fade = 1; mode = 'play'; keys.clear(); useHeld = tap = false; stick.id = look.id = null; stick.x = stick.y = 0;
  W.stalkers.forEach((g, i) => { const m = S.m[i]; g.position.set(m.x, 0, m.z); g.rotation.set(0, m.yaw, 0); g.scale.setScalar(1); g.userData.head.rotation.set(DRESS[m.id].tilt, 0, 0); }); W.ana.rotation.y = 0.4; W.key.visible = true; W.key.position.set(S.key.x, S.key.y, S.key.z); W.key.rotation.set(-1.35, 0.4, 0); W.slats.position.y = 0; W.lever.rotation.x = 2.5; W.lamp.material.emissive.set('#ff2418');
  show(null); $('goal').textContent = goal(); say(touch ? 'Left thumb walks, right thumb looks' : 'They only move when you are not looking', 5); lock();
}
function pause() { if (mode !== 'play') return; mode = 'pause'; show('pause'); snd.pause(); if (document.pointerLockElement) document.exitPointerLock(); }
function resume() { mode = 'play'; snd.resume(); keys.clear(); show(null); last = 0; lock(); }
function finish(won) {
  mode = 'end'; endT = 0; if (document.pointerLockElement) document.exitPointerLock(); const t = Math.round(S.t), best = +store.get('ac-best') || 0; if (won && (!best || t < best)) store.set('ac-best', t);
  $('endH').textContent = won ? 'You got out' : 'She was behind you'; if (!won && S.m[S.by].id === 'sherwani') $('endH').textContent = 'He was behind you';
  $('endP').textContent = won ? `You lasted ${t} seconds${best && t >= best ? `. Your best is ${best}.` : best ? '. That is your best yet.' : '.'}` : ['You never found the keys.', 'You had the keys, but the lights were still off.', 'The shutter was already opening.'][S.stage]; $('again').textContent = won ? 'Play again' : 'Try again'; show('end'); $('again').focus();
}
$('go').onclick = start; $('again').onclick = start; $('back').onclick = resume; $('quit').onclick = () => { mode = 'title'; snd.pause(); show('title'); };
addEventListener('blur', () => mode === 'play' && !AC_TEST && pause()); document.addEventListener('visibilitychange', () => document.hidden && !AC_TEST && pause());

// Input. Mouse look works locked, or by dragging where the browser refuses the lock; arrow keys also turn.
addEventListener('keydown', e => { if (e.code === 'Escape' && mode === 'play') pause(); if (mode === 'play') { keys.add(e.code); if (e.code === 'KeyE' || e.code === 'Space') tap = true; if (/Arrow|Space/.test(e.code)) e.preventDefault(); } }); addEventListener('keyup', e => keys.delete(e.code));
const turn = (dx, dy, k) => { yaw -= dx * k; pitch = Math.max(-1.2, Math.min(1.1, pitch - dy * k)); };
canvas.addEventListener('pointerdown', e => {
  if (mode !== 'play') return; if (e.pointerType === 'touch') { canvas.setPointerCapture(e.pointerId); if (e.clientX < innerWidth * 0.45 && stick.id === null) { Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }); $('stick').style.cssText = `left:${e.clientX}px;top:${e.clientY}px`; $('stick').classList.add('on'); } else if (look.id === null) Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY }); return; }
  if (!locked && !drag) lock(); if (drag) { canvas.setPointerCapture(e.pointerId); Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY }); } else if (e.button === 0) useHeld = tap = true;
});
canvas.addEventListener('pointermove', e => {
  if (mode !== 'play') return; if (e.pointerId === stick.id) { let x = (e.clientX - stick.ox) / 52, y = (e.clientY - stick.oy) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; $('knob').style.transform = `translate(${x * 34}px,${y * 34}px)`; }
  else if (e.pointerId === look.id) { turn(e.clientX - look.x, e.clientY - look.y, (e.pointerType === 'touch' ? 0.0062 : 0.0042) * sens); look.x = e.clientX; look.y = e.clientY; } else if (locked) turn(e.movementX, e.movementY, 0.0021 * sens);
});
const up = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('stick').classList.remove('on'); $('knob').style.transform = ''; } if (e.pointerId === look.id) look.id = null; useHeld = false; }; for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, up);
const ub = $('use'); ub.addEventListener('pointerdown', e => { useHeld = tap = true; try { ub.setPointerCapture(e.pointerId); } catch { /* synthetic */ } }); for (const n of ['pointerup', 'pointercancel']) ub.addEventListener(n, () => { useHeld = false; }); ub.addEventListener('contextmenu', e => e.preventDefault()); $('pz').onclick = pause; $('sens').oninput = e => { sens = +e.target.value; store.set('ac-sens', sens); }; sens = +store.get('ac-sens') || 1; $('sens').value = sens;

function events() {
  for (const e of S.ev) {
    if (e === 'step') snd.step(keys.has('ShiftLeft')); else if (e === 'key') { snd.key(); W.key.visible = false; $('goal').textContent = goal(); say('You have the keys. The fuse box is on the back wall.'); }
    else if (e === 'power') { snd.power(); snd.shutter(true); W.lever.rotation.x = 0.6; W.lamp.material.emissive.set('#3dff5a'); $('goal').textContent = goal(); say('The shutter is opening. Get to it.'); } else if (e === 'dark') snd.dark(); else if (e === 'lit') snd.click(); else if (e === 'trip') say('The lights are gone again'); else if (e === 'winded') snd.winded(); else if (e === 'open') snd.shutter(false);
    else if (e === 'caught') { snd.scream(); $('hud').hidden = true; mode = 'caught'; endT = 0; } else if (e === 'out') { snd.out(); mode = 'leaving'; endT = 0; }
    else if (e.scrape !== undefined) snd.scrape(S.m[e.scrape]); else if (e.breath !== undefined) snd.breath(S.m[e.breath]); else if (e.spot !== undefined && e.d < 3.2) { snd.spot(e.d); fear = Math.max(fear, Math.min(1, 1.7 / e.d)); }
  }
}
// How far the torch beam travels, so its bounce light sits on the thing it hits.
function hit(o, d) { let t = 20; const ax = (p, v, w) => { if (Math.abs(v) > 1e-6) { const q = ((v > 0 ? w[1] : w[0]) - p) / v; if (q > 0) t = Math.min(t, q); } }; ax(o.x, d.x, [-ROOM.x, ROOM.x]); ax(o.y, d.y, [0, ROOM.h]); ax(o.z, d.z, [-ROOM.z, ROOM.z]); for (const b of BOXES) { let a = 0, e = t; for (const [p, v, lo, hi] of [[o.x, d.x, b[0], b[2]], [o.y, d.y, 0, b[4] ? 2 : 1], [o.z, d.z, b[1], b[3]]]) { if (Math.abs(v) < 1e-6) { if (p < lo || p > hi) e = -1; continue; } let m = (lo - p) / v, n = (hi - p) / v; if (m > n) [m, n] = [n, m]; a = Math.max(a, m); e = Math.min(e, n); } if (a < e && a > 0.05) t = a; } return t; }
const V = new THREE.Vector3(), Q = new THREE.Vector3();
function draw(dt, now) {
  const s = S, t = now / 1000; let beam = 1, lights = 0;
  if (mode === 'title' || mode === 'load' || (mode === 'pause' && !s)) {
    titleT += dt; const a = Math.sin(titleT * 0.17) * 0.09; const wide = cam.aspect > 1; cam.position.set(wide ? 0.55 : 0.1, 1.5, -0.4 + Math.sin(titleT * 0.1) * 0.08); cam.rotation.set((wide ? -0.02 : -0.36) + Math.sin(titleT * 0.23) * 0.012, (wide ? 0.36 : -0.04) + a, 0); beam = 0.86 + 0.14 * Math.sin(titleT * 1.3) * Math.sin(titleT * 0.7);
    const g = W.stalkers; [[-0.05, -2.2, 0.15], [0.95, -3.1, -0.15], [-1.15, -3.3, 0.3]].forEach(([x, z, r], i) => { g[i].position.set(x, 0, z); g[i].rotation.set(0, r, 0); g[i].scale.setScalar(1); }); W.key.visible = false; W.slats.position.y = 0; W.ana.visible = false;
  } else {
    W.ana.visible = true; const p = s.p; bob = p.step / 0.72 * Math.PI; const by = Math.abs(Math.sin(bob)) * 0.028; cam.position.set(p.x + Math.cos(yaw) * Math.sin(bob) * 0.008, EYE + by, p.z); cam.rotation.set(pitch, yaw, 0);
    if (s.warn) beam = Math.sin(t * 38) + Math.sin(t * 23) > 0.2 ? 0.25 : 0.9; if (s.dark > 0) beam = 0;
    s.m.forEach((m, i) => { const g = W.stalkers[i], h = g.userData.head; g.position.set(m.x, 0, m.z); if (!m.seen || !m.on) { g.rotation.y = m.yaw; if (m.on) { const d = m.d || 5; h.rotation.set(DRESS[m.id].tilt - Math.max(0, 0.16 - d * 0.03), Math.sin(m.x * 7 + m.z * 5) * 0.12, Math.sin(m.x * 5 - m.z * 3) * 0.22); g.rotation.z = Math.sin(m.x * 3 + m.z * 4) * 0.025; } } });
    // The bride on the podium never leaves it, but she does turn to face you.
    const ax = W.ana.position.x - p.x, az = W.ana.position.z - p.z, off = Math.abs(Math.atan2(Math.sin(Math.atan2(-ax, -az) - yaw), Math.cos(Math.atan2(-ax, -az) - yaw))); if (s.stage > 0 && (off > 1.3 || s.dark > 0)) W.ana.rotation.y = Math.atan2(p.x, p.z);
    if (s.power) { lights = s.power < 0.25 ? 0.7 : s.power < 0.6 ? 0.1 : s.power < 5.2 ? 1 : s.power < 6 ? 0.45 : 0; W.slats.position.y = s.shutter * 2.42; W.fans.forEach((f, i) => { f.rotation.y += dt * Math.min(5, s.power * 1.4) * (i ? 1 : -1); }); }
    if (mode === 'caught') {
      endT += dt; const m = W.stalkers[s.by], k = Math.min(1, endT / 0.12), d = 0.98 - 0.46 * k + Math.sin(endT * 47) * 0.012; pitch += (0.02 - pitch) * 0.4; m.position.set(p.x - Math.sin(yaw) * d, EYE - DRESS[s.m[s.by].id].y - 0.13, p.z - Math.cos(yaw) * d); m.rotation.set(0.1, Math.atan2(Math.sin(yaw), Math.cos(yaw)), 0); m.userData.head.rotation.set(0.05, Math.sin(endT * 31) * 0.07, 0.3 + Math.sin(endT * 43) * 0.05); beam = 0.32; fear = 1; cam.rotation.z = Math.sin(endT * 29) * 0.03 * k;
      if (endT > 1.05) fade = Math.min(1, fade + dt * 5); if (endT > 1.5) finish(false);
    }
    if (mode === 'leaving') { endT += dt; cam.position.z += endT * 0.5; fade = Math.min(1, endT / 1.4); if (endT > 1.6) finish(true); }
  }
  if (mode !== 'caught' && mode !== 'leaving') fade = Math.max(mode === 'end' ? 1 : 0, fade - dt * 1.2);
  if (mode === 'end') fade = Math.max(0.0, 1); fear = mode === 'caught' ? 1 : Math.max(0, fear - dt * 0.8);
  cam.updateMatrixWorld(); cam.getWorldDirection(V); torchDir.lerp(V, 1 - Math.exp(-dt * 13)).normalize(); const T = W.torch; Q.set(0.17, -0.2, 0.05).applyQuaternion(cam.quaternion); T.position.copy(cam.position).add(Q); T.target.position.copy(cam.position).addScaledVector(torchDir, 6); T.target.updateMatrixWorld(); const L = hit(cam.position, torchDir); reach += (Math.min(L, 9) - reach) * (1 - Math.exp(-dt * 5)); T.intensity = (26 + 17 * reach) * beam; // the eye adjusts: distant beams read brighter
  const near = Math.max(0.3, L - 0.45); W.bounce.position.copy(cam.position).addScaledVector(torchDir, near); W.bounce.intensity = beam * 1.7 / (1 + L * 0.2);
  Q.copy(cam.position).addScaledVector(torchDir, L); if (Q.z < -ROOM.z + 0.05 && Math.abs(Q.x) < 1.36 && Q.y > 0.15 && Q.y < 2.65) { V.set(torchDir.x, torchDir.y, -torchDir.z); const far = Math.max(0.3, hit(Q, V) - 1.1); W.bounce.position.copy(Q).addScaledVector(V, Math.min(far, 5)); W.bounce.intensity = beam * 7; } // the mirror throws the beam back
  if (mode === 'caught') { W.bounce.position.copy(cam.position).add(Q.set(-Math.sin(yaw) * 0.12 + 0.1, -0.24, -Math.cos(yaw) * 0.12)); W.bounce.intensity = 0.42 + Math.sin(endT * 61) * 0.1; T.intensity = 2.5; }
  const du = W.dust.material.uniforms; du.o.value.copy(T.position); du.d.value.copy(torchDir); du.k.value = beam * 0.5; du.t.value = t;
  for (const l of W.lamps) l.intensity = 17 * lights; for (const m of W.tubes) m.material.emissiveIntensity = 5 * lights; W.scene.environmentIntensity = 0.018 + 0.4 * lights; W.exit.intensity = 2.2; W.outside.intensity = 90 * (s?.shutter || 0) * (mode === 'title' ? 0 : 1);
  const u = quad.material.uniforms; u.t.value = t % 10; u.fear.value = fear; u.fade.value = fade; if (level === 'low') { R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = (tick = !tick); W.mirror.visible = cam.position.z < 1.5; } else { R.shadowMap.autoUpdate = true; W.mirror.visible = true; } R.info.reset(); R.setRenderTarget(rt); R.render(W.scene, cam); R.setRenderTarget(null); R.render(post, pc);
}
function sim(dt) {
  const k = (...a) => a.some(c => keys.has(c)) ? 1 : 0; yaw += (k('ArrowLeft', 'KeyQ') - k('ArrowRight')) * dt * 2.3;
  const f = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') - stick.y, r = k('KeyD') - k('KeyA') + stick.x, sy = Math.sin(yaw), cy = Math.cos(yaw), hv = cam.fov * Math.PI / 360;
  const inp = { mx: -sy * f + cy * r, mz: -cy * f - sy * r, run: !!k('ShiftLeft', 'ShiftRight') || Math.hypot(stick.x, stick.y) > 0.97, use: tap || useHeld || !!k('KeyE', 'Space'), view: { yaw, pitch, halfV: hv, halfH: Math.atan(Math.tan(hv) * cam.aspect) } };
  acc += dt; while (acc >= DT && mode === 'play') { step(S, inp); events(); acc -= DT; if (tap) { tap = false; inp.use = useHeld || keys.has('KeyE') || keys.has('Space'); } }
  let near = 9; for (const m of S.m) if (m.on) near = Math.min(near, m.d ?? 9); snd.listen(S.p, yaw, near, dt);
  const tg = target(S); $('prompt').hidden = !tg; $('use').hidden = !tg || !touch; if (tg) $('prompt').textContent = tg === 'key' ? (touch ? 'Take the keys' : 'Press E to take the keys') : (touch ? 'Hold to switch on the power' : 'Hold E to switch on the power'); $('use').textContent = tg === 'key' ? 'Take' : 'Hold'; $('bar').style.transform = `scaleX(${S.hold})`; $('barw').hidden = !(S.hold > 0); $('dot').classList.toggle('hot', !!tg);
  if (hintT > 0 && (hintT -= dt) <= 0) $('msg').classList.remove('on');
}
function loop(now) {
  requestAnimationFrame(loop); const raw = last ? (now - last) / 1000 : DT, dt = Math.min(0.1, raw); last = now; if (!W) return; if (mode === 'play') sim(dt); draw(dt, now);
  // First visit only: step the quality down if this device cannot keep up.
  if (auto && !store.get('ac-quality') && mode === 'play' && raw < 0.5) { frames++; if (frames > 60) slow += (raw - slow) * 0.03; if (frames > 260 && slow > 0.027 && level !== 'low') { setLevel(level === 'high' ? 'medium' : 'low', false); frames = 0; slow = 0; } }
}
const AC_TEST = location.hash === '#test';
resize(); W = await createWorld(R, touch, v => { $('load').style.transform = `scaleX(${v})`; }); resize(); R.compile(W.scene, cam); mode = 'title'; $('go').disabled = false; $('go').textContent = 'Start the night shift'; $('loadw').hidden = true; requestAnimationFrame(loop);
if (AC_TEST) window.AC = { get snd() { return snd; }, get S() { return S; }, W, R, cam, get mode() { return mode; }, look: (y, p = 0) => { yaw = y; pitch = p; }, setLevel, THREE, draw };
