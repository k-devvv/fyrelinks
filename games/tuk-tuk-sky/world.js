// Everything you can see: the tuk-tuks, the rooftop city, kites, sky and road.
import * as THREE from 'three';
import { place, rng } from './sim.js';

export const THEMES = [
  { top: '#2f86c8', mid: '#ffc9a3', low: '#ff9a78', fog: '#ffc3a2', sun: '#ffe2ae', key: 3.1, amb: 2.5, cloud: '#ffe9dc', shade: '#e79a92', road: '#8d8096', far: '#e8a59a' },
  { top: '#1277cf', mid: '#8fdcf0', low: '#dff6fb', fog: '#c3ebf5', sun: '#fff6df', key: 3.3, amb: 2.4, cloud: '#ffffff', shade: '#a9cfe6', road: '#8b8794', far: '#9fcbdc' },
  { top: '#1b0f4a', mid: '#8a3a8f', low: '#ff8a6b', fog: '#a34d86', sun: '#ffc08a', key: 2.6, amb: 2.7, cloud: '#e59bb0', shade: '#7c3f86', road: '#8674a0', far: '#7f3a7c' }];
const WALL = ['#f2785c', '#f7c04a', '#4fb8ae', '#f4a3b5', '#f3e3c7', '#9a7bbd', '#6fb4d8', '#f0a066', '#e9d9a6', '#d9828f'];
const KITE = ['#ff3d6e', '#ffcf33', '#19b6a8', '#ff7a2f', '#ffffff', '#7a4fd0', '#2f8fe6', '#a6d835'];

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
const half = (r, a = 18, b = 8) => new THREE.SphereGeometry(r, a, b, 0, Math.PI * 2, 0, Math.PI / 2);
const HP = Math.PI / 2;

// Join many painted shapes into one, so the graphics card draws them in a single go.
function bake(list) {
  const P = [], N = [], C = [], m = new THREE.Matrix4(), c = new THREE.Color(), o = new THREE.Object3D();
  for (const [g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1] of list) {
    const q = g.index ? g.toNonIndexed() : g.clone(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); m.copy(o.matrix); q.applyMatrix4(m); c.set(color);
    const p = q.attributes.position.array, n = q.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } for (let i = 0; i < p.length; i += 3) C.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
const painted = (o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------- tuk-tuk ----------
// side outline (forward, up) pushed out to a width with rounded edges
function side(width, bevel, draw) {
  const s = new THREE.Shape(); draw(s); const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(HP); return g;
}
const TUB = side(1.72, .08, s => { s.moveTo(-1.42, .5); s.lineTo(-1.46, 1.2); s.lineTo(-.2, 1.2); s.quadraticCurveTo(-.05, 1.18, 0, .95); s.lineTo(.08, .5); });
const NOSE = side(1.12, .1, s => { s.moveTo(.62, .55); s.lineTo(.68, 1.18); s.quadraticCurveTo(.98, 1.34, 1.2, 1.12); s.quadraticCurveTo(1.52, .9, 1.44, .55); });
const HOOD = side(1.76, .09, s => { s.moveTo(-1.5, 1.22); s.lineTo(-1.52, 1.95); s.quadraticCurveTo(-1.5, 2.44, -1.05, 2.47); s.lineTo(.7, 2.44); s.quadraticCurveTo(1.04, 2.42, 1.1, 2.18); s.lineTo(.9, 2.16); s.lineTo(-.98, 2.18); s.quadraticCurveTo(-1.16, 2.14, -1.16, 1.9); s.lineTo(-1.12, 1.22); });
const FENDER = side(.34, .05, s => { s.moveTo(-.56, 0); s.quadraticCurveTo(-.5, .52, 0, .54); s.quadraticCurveTo(.5, .52, .56, 0); s.lineTo(.42, 0); s.quadraticCurveTo(.36, .38, 0, .4); s.quadraticCurveTo(-.36, .38, -.42, 0); });
const PLAIN = '#ffffff';
function plate(text) {
  return canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#241433'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#241433'; x.font = 'bold 52px "Lilita One",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 3, w - 34); });
}
export function tukTuk({ ghost = false, body = '#e8347a', hood = '#ffc021', trim = '#12a597', shirt = '#3fa7d6', name = 'SKY 01' } = {}) {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); const c = q => ghost ? PLAIN : q, dark = c('#2a1a36'), cream = c('#fff1d2'), steel = c('#c9c4d2'), L = [];
  const add = (...a) => L.push(a);
  add(TUB, c(body)); add(NOSE, c(body)); add(HOOD, c(hood)); add(box(1.5, .14, 2.7), dark, 0, .5, 0); add(box(1.2, .1, .75), dark, 0, .58, -.35);
  // rear: window, hood seams, bumper, lamps, vents, painted kites
  add(box(1, .44, .06), dark, 0, 1.84, 1.58); add(box(.88, .32, .06), c('#8fd6e6'), 0, 1.84, 1.6); add(box(.05, .32, .07), dark, 0, 1.84, 1.605);
  add(box(1.72, .09, .08), trim === body ? cream : c(trim), 0, 1.27, 1.55); add(box(1.78, .16, .2), dark, 0, .56, 1.56); add(box(1.5, .06, .24), steel, 0, .6, 1.58);
  for (const x of [-.7, .7]) { add(box(.2, .3, .08), dark, x, 1, 1.53); add(box(.15, .13, .09), c('#ff3b4e'), x, 1.06, 1.54); add(box(.15, .1, .09), c('#ffb02e'), x, .92, 1.54); }
  for (let i = 0; i < 3; i++) add(box(.62, .035, .06), dark, 0, 1.16 - i * .075, 1.535);
  for (const x of [-.46, .46]) { add(box(.2, .2, .05), c('#ffd23f'), x, .99, 1.53, 0, 0, .785); add(box(.1, .1, .06), c(trim), x, .99, 1.535, 0, 0, .785); }
  for (const x of [-.875, .875]) { add(box(.05, .12, 1.1), c(trim), x, 1.06, .85); for (const [z, k] of [[.5, '#ffd23f'], [.85, cream], [1.2, '#ffd23f']]) add(box(.05, .24, .24), c(k), x, .84, z, .785); add(FENDER, c(trim), x * .99, .42, .85); add(box(.05, .06, 2.3), cream, x * 1.005, 2.2, .2); }
  // cabin
  add(box(1.36, .2, .55), c('#7d2f55'), 0, .86, .78); add(box(1.36, .62, .16), c('#a13c6b'), 0, 1.24, 1.08); add(box(.62, .14, .4), c('#7d2f55'), 0, .92, -.2);
  for (const x of [-.6, .6]) { add(cyl(.035, .035, 1.06, 8), dark, x, 1.7, -.86, -.16); add(cyl(.03, .03, .95, 8), dark, x * 1.3, 1.68, .1); add(cyl(.02, .02, .34, 6), dark, x * 1.28, 1.6, -1, 0, 0, x > 0 ? -1.1 : 1.1); add(ball(.11), steel, x * 1.52, 1.68, -1, 0, 0, 0, 1, 1.25, .5); }
  add(box(1.2, .07, .07), dark, 0, 1.24, -.94); add(box(1.24, .1, .1), dark, 0, 2.16, -1.02);
  // face
  add(cyl(.24, .2, .22, 18), steel, 0, 1.02, -1.42, HP); add(ball(.19), c('#fff6c4'), 0, 1.02, -1.5, 0, 0, 0, 1, 1, .5); for (const x of [-.42, .42]) add(ball(.08), c('#ffb02e'), x, 1.02, -1.36); add(box(.9, .05, .05), cream, 0, .76, -1.52); add(FENDER, c(trim), 0, .42, -1.12);
  add(box(.5, .2, .04), c('#ffd23f'), 0, 2.34, -1.13, -.2);
  // driver
  add(cyl(.2, .27, .6, 12), c(shirt), 0, 1.28, -.25); add(ball(.19), c('#b87549'), 0, 1.76, -.27); add(half(.205), c('#2b1a1a'), 0, 1.79, -.25); for (const x of [-.24, .24]) add(cyl(.06, .055, .56, 8), c(shirt), x, 1.38, -.5, 1.15); add(cyl(.025, .025, .72, 6), dark, 0, 1.28, -.78, 0, 0, HP); add(cyl(.03, .03, .5, 6), dark, 0, 1.05, -.82, .2);
  add(box(.3, .1, .05), dark, 0, 1.8, -.455); add(box(.12, .06, .06), dark, -.09, 1.77, -.46); add(box(.12, .06, .06), dark, .09, 1.77, -.46); add(ball(.05), c('#a8663c'), 0, 1.73, -.47); for (const x of [-.055, .055]) add(ball(.06), dark, x, 1.675, -.45, 0, 0, x > 0 ? -.35 : .35, 1.5, .55, .7); add(cyl(.12, .15, .1, 10), c('#ff7a2f'), 0, 1.58, -.27);
  // a bundle of kites on the roof
  add(box(1.3, .05, 1.2), dark, 0, 2.52, .3); for (let i = 0; i < 4; i++) add(box(.74, .05, .74), c(KITE[(i * 3 + 1) % 8]), (i - 1.5) * .12, 2.57 + i * .055, .3 + (i % 2) * .1, .04, .785 + i * .22);
  const mat = ghost ? painted({ transparent: true, opacity: .3, depthWrite: false }) : painted(), shell = new THREE.Mesh(bake(L), mat); shell.castShadow = !ghost; shell.receiveShadow = !ghost; b.add(shell);
  if (!ghost) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.6, .22), new THREE.MeshLambertMaterial({ map: plate(name) })); p.position.set(0, .76, 1.585); b.add(p); }
  const wg = bake([[cyl(.37, .37, .2, 20), dark, 0, 0, 0, 0, 0, HP], [cyl(.2, .2, .22, 12), steel, 0, 0, 0, 0, 0, HP], [box(.23, .3, .06), dark], [box(.23, .06, .3), dark]]), wheels = [];
  for (const [x, z] of [[0, -1.12], [-.78, .85], [.78, .85]]) { const w = new THREE.Mesh(wg, mat); w.castShadow = !ghost; w.position.set(x, .37, z); g.add(w); wheels.push(w); }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), new THREE.MeshBasicMaterial({ color: '#1a0830', transparent: true, opacity: .32, depthWrite: false })); sh.rotation.x = -HP;
  g.userData = { body: b, wheels, shadow: sh }; return g;
}

// ---------- shared pictures and props ----------
const noise = (x, w, h, n, colors, r) => { for (let i = 0; i < n; i++) { x.fillStyle = colors[i % colors.length]; const q = 1 + Math.random() * r; x.fillRect(Math.random() * w, Math.random() * h, q, q); } };
const facade = v => canvasTex(256, 512, (x, w, h) => {
  x.fillStyle = '#fbf6ee'; x.fillRect(0, 0, w, h); noise(x, w, h, 2600, ['rgba(120,70,60,.07)', 'rgba(255,255,255,.25)', 'rgba(60,30,60,.06)'], 9);
  for (let j = 0; j < 4; j++) {
    const y = j * 128; x.fillStyle = 'rgba(70,35,70,.2)'; x.fillRect(0, y + 118, w, 10); x.fillStyle = '#fffaf2'; x.fillRect(0, y + 110, w, 9);
    for (let i = 0; i < 2; i++) {
      const cx = 64 + i * 128, k = (i + j * 2 + v) % 4;
      x.fillStyle = '#e4d3c4'; x.beginPath(); x.roundRect(cx - 31, y + 16, 62, 78, v ? 6 : [31, 31, 4, 4]); x.fill();
      x.fillStyle = k === 1 ? '#ffd98a' : '#4b3a63'; x.beginPath(); x.roundRect(cx - 23, y + 24, 46, 66, v ? 3 : [23, 23, 2, 2]); x.fill();
      x.fillStyle = 'rgba(160,215,235,.4)'; if (k !== 1) x.fillRect(cx - 18, y + 34, 14, 48); x.fillStyle = '#e4d3c4'; x.fillRect(cx - 2, y + 24, 4, 66); x.fillRect(cx - 23, y + 54, 46, 4);
      if (k === 0) { x.fillStyle = '#5d8f88'; x.fillRect(cx - 47, y + 28, 17, 62); x.fillRect(cx + 30, y + 28, 17, 62); x.fillStyle = 'rgba(0,0,0,.2)'; for (let q = 0; q < 8; q++) { x.fillRect(cx - 45, y + 32 + q * 7, 13, 2); x.fillRect(cx + 32, y + 32 + q * 7, 13, 2); } }
      if (k === 2) { x.fillStyle = 'rgba(50,25,60,.25)'; x.fillRect(cx - 40, y + 98, 84, 9); x.fillStyle = '#6a4a78'; x.fillRect(cx - 42, y + 66, 84, 4); x.fillRect(cx - 42, y + 94, 84, 5); for (let q = 0; q < 12; q++) x.fillRect(cx - 41 + q * 7.3, y + 68, 2, 28); }
      if (k === 3) { x.fillStyle = '#d9d5dd'; x.fillRect(cx + 26, y + 74, 30, 20); x.fillStyle = '#8f8a99'; x.beginPath(); x.arc(cx + 38, y + 84, 7, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(80,45,60,.1)'; x.fillRect(cx - 20, y + 94, 5, 18 + k * 4); x.fillRect(cx + 14, y + 94, 3, 14);
    }
  }
}, true);
const FACADES = [facade(0), facade(1)]; FACADES.forEach(t => t.repeat.set(1, 4));
const ASPHALT = canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#e6e2e8'; x.fillRect(0, 0, w, h); noise(x, w, h, 9000, ['rgba(40,30,60,.07)', 'rgba(255,255,255,.3)', 'rgba(90,70,90,.06)'], 1.2);
  x.fillStyle = 'rgba(60,45,80,.09)'; x.fillRect(30, 60, 62, 48); x.fillRect(168, 170, 50, 66); x.strokeStyle = 'rgba(40,25,55,.2)'; x.lineWidth = 1.2; for (let i = 0; i < 5; i++) { let a = Math.random() * w, b = Math.random() * h; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 7; k++) x.lineTo(a += (Math.random() - .5) * 34, b += Math.random() * 16); x.stroke(); }
}, true);
const RANGOLI = canvasTex(512, 512, (x, w) => {
  x.translate(w / 2, w / 2); const ring = (n, r, s, c) => { x.fillStyle = c; for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * Math.PI * 2); x.beginPath(); x.moveTo(0, -r + s); x.quadraticCurveTo(s * .8, -r, 0, -r - s); x.quadraticCurveTo(-s * .8, -r, 0, -r + s); x.fill(); x.restore(); } };
  x.lineWidth = 7; x.strokeStyle = '#fff'; for (const r of [238, 160, 82]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); } ring(16, 198, 34, '#ff3d6e'); ring(16, 198, 16, '#ffcf33'); ring(12, 120, 34, '#19b6a8'); ring(12, 120, 15, '#fff'); ring(8, 44, 36, '#ff7a2f'); x.fillStyle = '#ffcf33'; x.beginPath(); x.arc(0, 0, 18, 0, 7); x.fill();
  x.fillStyle = '#fff'; for (let i = 0; i < 32; i++) { x.beginPath(); x.arc(Math.cos(i * Math.PI / 16) * 249, Math.sin(i * Math.PI / 16) * 249, 5, 0, 7); x.fill(); }
});
const SIGNS = [['CHAI NAGAR', 'garam garam', '#c2264f', '#ffe9c2'], ['पतंग घर', 'KITE HOUSE', '#0f7f86', '#fff1d2'], ['HAWA MARKET', '40 floors up', '#5a3a9c', '#ffd23f'], ['मस्त लस्सी', 'MAST LASSI', '#f2b01e', '#4a1838'], ['SKY TYRES', 'puncture? jump!', '#1f5fae', '#fff'], ['बादल डोसा', 'CLOUD DOSA', '#d9541e', '#fff1d2']].map(([a, b, bg, ink]) => canvasTex(512, 256, (x, w, h) => {
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = ink; x.lineWidth = 8; x.strokeRect(16, 16, w - 32, h - 32); x.fillStyle = 'rgba(255,255,255,.1)'; for (let i = -4; i < 14; i += 2) { x.beginPath(); x.moveTo(i * 50, h); x.lineTo(i * 50 + 50, h); x.lineTo(i * 50 + 170, 0); x.lineTo(i * 50 + 120, 0); x.fill(); }
  x.textAlign = 'center'; x.fillStyle = 'rgba(0,0,0,.28)'; x.font = '84px "Lilita One","Nirmala UI",Arial'; x.fillText(a, w / 2 + 5, 137, 440); x.fillStyle = ink; x.fillText(a, w / 2, 132, 440); x.font = '40px "Lilita One",Arial'; x.fillText(b, w / 2, 200, 420);
}));

const PROPS = {
  slab: bake([[box(1, 1, 1), PLAIN]]),
  wall: bake([[box(1, 1, .045), PLAIN, 0, .5, .4775], [box(1, 1, .045), PLAIN, 0, .5, -.4775], [box(.045, 1, .91), PLAIN, .4775, .5], [box(.045, 1, .91), PLAIN, -.4775, .5], [box(1.03, .16, .075), '#fff6e6', 0, 1.04, .4775], [box(1.03, .16, .075), '#fff6e6', 0, 1.04, -.4775], [box(.075, .16, .95), '#fff6e6', .4775, 1.04], [box(.075, .16, .95), '#fff6e6', -.4775, 1.04]]),
  tank: bake([[cyl(.95, .95, 1.5, 16), '#3a3344', 0, 1.65], [cyl(.35, .95, .35, 16), '#4a4356', 0, 2.57], [cyl(.34, .34, .16, 10), '#2a2433', 0, 2.8], [cyl(.98, .98, .07, 16), '#575064', 0, 1.3], [cyl(.98, .98, .07, 16), '#575064', 0, 1.95], [box(1.9, .12, 1.9), '#b79c86', 0, .86], ...[[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]].map(([x, z]) => [box(.16, .85, .16), '#b79c86', x, .42, z])]),
  stair: bake([[box(3, 2.7, 2.6), PLAIN, 0, 1.35], [box(3.4, .22, 3), '#fff2dc', 0, 2.8], [box(1, 1.9, .1), '#3d6f78', .5, .95, 1.31], [box(.7, .6, .1), '#4b3a63', -.8, 1.6, 1.31], [box(.14, .14, .14), '#ffd23f', .85, .95, 1.38]]),
  wash: bake([[cyl(.05, .05, 2.3, 6), '#7a5a4a', -2.3, 1.15], [cyl(.05, .05, 2.3, 6), '#7a5a4a', 2.3, 1.15], [box(4.6, .025, .025), '#fff', 0, 2.2], ...['#ff5a6e', '#ffffff', '#ffcf33', '#4aa8d8', '#ff9a4a', '#7fd0b4'].map((k, i) => [box(.6, .85 + (i % 3) * .22, .04), k, -1.8 + i * .72, 1.76 - (i % 3) * .11, 0, .06 * (i % 2 ? 1 : -1)])]),
  dish: bake([[cyl(.05, .05, 1.2, 6), '#8f8a99', 0, .6], [half(.62), '#ece8ef', 0, 1.35, 0, 1, 0, 0, 1, .4, 1], [cyl(.02, .02, .6, 4), '#6a6474', 0, 1.6, .2, .9]]),
  pots: bake([-.9, 0, .9].flatMap((x, i) => [[cyl(.3, .2, .42, 10), '#c5603a', x, .21], [ball(.4 + i * .05, 8, 6), ['#4f9e4a', '#7dbb46', '#3f8a55'][i], x, .72], [ball(.12, 6, 5), ['#ff5a8a', '#ffcf33', '#ff7a2f'][i], x + .2, .98, .16]])),
  chhatri: bake([[box(3.4, .3, 3.4), '#fff2dc', 0, .15], ...[[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].flatMap(([x, z]) => [[cyl(.15, .2, 2.5, 10), '#fff6e6', x, 1.5, z]]), [box(3.7, .24, 3.7), '#fff2dc', 0, 2.85], [half(1.55, 20, 10), PLAIN, 0, 2.95, 0, 0, 0, 0, 1, 1.15, 1], [cyl(.05, .2, .8, 8), '#ffc83d', 0, 5], [ball(.17, 8, 6), '#ffc83d', 0, 5.1]]),
  dome: bake([[cyl(1, 1.04, .5, 22), '#fff2dc', 0, .25], [half(1, 24, 12), PLAIN, 0, .5, 0, 0, 0, 0, 1, 1.15, 1], [cyl(.03, .12, .5, 8), '#ffc83d', 0, 1.85], [ball(.09, 8, 6), '#ffc83d', 0, 2]]),
  person: bake([[cyl(.11, .11, .8, 7), '#4a3a5a', -.13, .4], [cyl(.11, .11, .8, 7), '#4a3a5a', .13, .4], [cyl(.24, .28, .75, 9), PLAIN, 0, 1.12], [ball(.21, 10, 8), '#a8693f', 0, 1.72], [half(.225, 10, 5), '#2b1a1a', 0, 1.75], [cyl(.07, .07, .72, 6), PLAIN, -.3, 1.7, .1, .25, 0, .45], [cyl(.07, .07, .72, 6), PLAIN, .3, 1.6, .1, .5, 0, -.5]]),
  tree: bake([[cyl(.16, .3, 2.6, 7), '#8a5a45', 0, 1.3], [new THREE.IcosahedronGeometry(1.5, 1), PLAIN, 0, 3.4, 0, 0, 0, 0, 1.15, .85, 1.1], [new THREE.IcosahedronGeometry(1, 1), PLAIN, 1.2, 2.8, .3, 0, 0, 0, 1, .8, 1], [new THREE.IcosahedronGeometry(1, 1), PLAIN, -1, 2.95, -.5, 0, 0, 0, 1, .8, 1]]),
  kite: bake([-1, 1].flatMap(m => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.3, 0, m * 1.15, .1, .12, 0, -1.3, 0], 3)); g.computeVertexNormals(); return [[g, m < 0 ? PLAIN : '#ffe9b0']]; }).concat([[box(.09, 1.1, .02), '#ff7a2f', .1, -1.8, 0, 0, 0, .2], [box(.09, 1, .02), '#fff', .02, -2.7, 0, 0, 0, -.25]])),
  bunting: bake([[cyl(.012, .016, 5.6, 8), '#fff1d2', -.5, 2.8, 0], [cyl(.012, .016, 5.6, 8), '#fff1d2', .5, 2.8, 0], ...Array.from({ length: 17 }, (_, i) => { const x = -.47 + i * .94 / 16, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.026, 0, 0, 0, -.62, 0, .026, 0, 0], 3)); g.computeVertexNormals(); return [g, KITE[i % 8], x, 5.5 - Math.cos(x * Math.PI) * .75, 0]; })]),
  leg: bake([[box(1.7, 1, 1.4), PLAIN], [box(2.5, .02, 1.9), '#fff2dc', 0, .47], [box(2.1, .012, 1.65), '#fff2dc', 0, .4]]),
  crate: bake([[box(1.8, 1.6, 1.8), '#c98545', 0, .85], ...[.14, 1.56].map(y => [box(1.96, .22, 1.96), '#8f5527', 0, y]), ...[[-.9, .9], [.9, .9], [-.9, -.9], [.9, -.9]].map(([x, z]) => [box(.2, 1.6, .2), '#8f5527', x, .85, z]), [box(1.9, .2, .06), '#a86a33', 0, .85, .91, 0, 0, .7], ...['#ff8a1f', '#ffb52e', '#ff6a1f', '#ffc83d', '#ff8a1f'].map((k, i) => [ball(.38, 9, 7), k, -.55 + (i % 3) * .55, 1.75, i < 3 ? .35 : -.35])]),
  spool: bake([[cyl(.42, .42, .9, 16), '#ff3d8b', 0, 0, 0, 0, 0, HP], ...[-.5, .5].map(x => [cyl(.66, .66, .1, 18), '#ffd23f', x, 0, 0, 0, 0, HP]), ...[-1, 1].map(x => [cyl(.09, .09, .5, 8), '#8f5527', x * .78, 0, 0, 0, 0, HP]), ...[-.28, 0, .28].map(x => [cyl(.44, .44, .05, 16), '#ffffff', x, 0, 0, 0, 0, HP])]),
  chai: bake([[cyl(.44, .3, .9, 14), '#c8693a', 0, 0], [cyl(.47, .45, .12, 14), '#e38a55', 0, .42], [cyl(.38, .38, .04, 14), '#f3cf9b', 0, .47], [cyl(.45, .42, .1, 14), '#fff1d2', 0, .02]])
};
// a flying kite with its string, one per driver
export function flyKite(color) {
  const kite = new THREE.Mesh(PROPS.kite, painted({ side: THREE.DoubleSide, color, emissive: color, emissiveIntensity: .25 })), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)); kite.castShadow = true;
  const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#ffffff' })); line.frustumCulled = false; return { kite, line, set(x, y, z) { const a = g.attributes.position, k = kite.position; a.array.set([x, y, z, k.x, k.y, k.z]); a.needsUpdate = true; } };
}
export function markRing() { const m = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.5, 32), new THREE.MeshBasicMaterial({ color: '#ff2b4e', transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.order = 'YXZ'; m.visible = false; return m; }
const LEAF = ['#ff8fb0', '#f6a5c0', '#7dbb55', '#5aa65a', '#ffb347'];

// ---------- build one track's world ----------
export function buildWorld(T, touch) {
  const th = THEMES[T.theme], R = rng(T.seed ^ 0x55aa), scene = new THREE.Scene(), d = new THREE.Object3D(), col = new THREE.Color(), q = {}, own = [];
  const pick = a => a[R() * a.length | 0], keep = o => { own.push(o); return o; };
  scene.fog = new THREE.Fog(th.fog, 70, 430);
  scene.add(new THREE.HemisphereLight(new THREE.Color(th.mid).lerp(new THREE.Color('#fff'), .55), new THREE.Color(th.shade), th.amb));
  const sun = new THREE.DirectionalLight(th.sun, th.key); sun.castShadow = true; const S = touch ? 1024 : 2048, HALF = 46; sun.shadow.mapSize.set(S, S); Object.assign(sun.shadow.camera, { left: -HALF, right: HALF, top: HALF, bottom: -HALF, near: 1, far: 260 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
  const toSun = new THREE.Vector3(-.62, .7, .34).normalize(), SX = new THREE.Vector3(), SY = new THREE.Vector3(), tgt = new THREE.Vector3(), light = front => { toSun.set(-.62, front ? .62 : .7, front ? -.62 : .34).normalize(); SX.set(0, 1, 0).cross(toSun).normalize(); SY.copy(toSun).cross(SX); }; light(false);

  // sky, sun, far skyline; follows the camera
  const dome = keep(new THREE.SphereGeometry(700, 32, 32)), p = dome.attributes.position, cs = [], A = new THREE.Color(th.low), B = new THREE.Color(th.mid), C = new THREE.Color(th.top);
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 700; if (h < .1) col.copy(A).lerp(B, Math.max(0, (h + .06) / .16)); else col.copy(B).lerp(C, Math.min(1, (h - .1) / .5)); cs.push(col.r, col.g, col.b); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  const sky = new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -4;
  const glow = keep(canvasTex(256, 256, x => { const g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(.3, 'rgba(255,246,214,1)'); g.addColorStop(.34, 'rgba(255,236,190,.45)'); g.addColorStop(1, 'rgba(255,225,170,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }));
  const disc = new THREE.Mesh(keep(new THREE.PlaneGeometry(300, 300)), new THREE.MeshBasicMaterial({ map: glow, transparent: true, fog: false, depthWrite: false })); disc.position.set(-170, 170, -600); disc.lookAt(0, 0, 0); disc.renderOrder = -3; sky.add(disc);
  const far = []; for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2 + R() * .05, h = 40 + R() * R() * 90, w = 14 + R() * 22, x = Math.cos(a) * 560, z = Math.sin(a) * 560; far.push([box(w, h, w), PLAIN, x, h / 2 - 60, z, 0, -a]); if (R() < .4) far.push([half(w * .42, 10, 5), PLAIN, x, h - 60, z, 0, 0, 0, 1, 1.3, 1]); }
  const farM = new THREE.Mesh(keep(bake(far)), new THREE.MeshBasicMaterial({ color: new THREE.Color(th.far).lerp(new THREE.Color(th.fog), .35), fog: false, depthWrite: false })); farM.renderOrder = -2; farM.frustumCulled = false; sky.add(farM); scene.add(sky);

  // road
  const pos = [], clr = [], uv = [], vert = (s, u, dy) => { place(T, s, u, q); pos.push(q.x, q.y + dy, q.z); uv.push((u + dy) / 7, s / 7); };
  const quad = (s, u1, u2, y1, y2, color) => { vert(s, u1, y1); vert(s, u2, y2); vert(s + 1, u1, y1); vert(s, u2, y2); vert(s + 1, u2, y2); vert(s + 1, u1, y1); col.set(color); for (let i = 0; i < 6; i++) clr.push(col.r, col.g, col.b); };
  for (let s = 0; s < T.n - 2; s++) {
    if (!T.road[s] || !T.road[s + 1]) continue;
    const h = T.w[s] / 2, stripe = (s >> 1) % 2, ramp = T.y[s + 1] - T.y[s] > .2, fin = s >= T.finish && s < T.finish + 6, base = ramp ? (stripe ? '#ffcf33' : '#ff8a3a') : th.road;
    if (fin) for (let i = 0; i < 12; i++) quad(s, -h + i * h / 6, -h + (i + 1) * h / 6, .02, .02, (i + s) % 2 ? '#ffffff' : '#2a1140');
    else { quad(s, -h, -h + .3, 0, 0, base); quad(s, -h + .3, -h + .48, 0, 0, '#ffd98a'); quad(s, -h + .48, -.13, 0, 0, base); quad(s, -.13, .13, 0, 0, s % 8 < 4 ? '#fff6e2' : base); quad(s, .13, h - .48, 0, 0, base); quad(s, h - .48, h - .3, 0, 0, '#ffd98a'); quad(s, h - .3, h, 0, 0, base); }
    const top = T.rail[s] ? .75 : .2, kc = (s >> 2) % 2 ? '#e8447f' : '#fff1d8'; quad(s, -h - .45, -h, top, top, '#fff6e6'); quad(s, h, h + .45, top, top, '#fff6e6'); quad(s, -h, -h, top, 0, kc); quad(s, h, h, 0, top, kc);
    quad(s, -h - .45, -h - .45, -.5, top, '#1c9a94'); quad(s, h + .45, h + .45, top, -.5, '#1c9a94'); quad(s, -h - .6, -h - .6, -1.6, -.5, '#f3dcc0'); quad(s, h + .6, h + .6, -.5, -1.6, '#f3dcc0'); quad(s, h + .6, -h - .6, -1.6, -1.6, '#b9798f');
  }
  const rg = keep(new THREE.BufferGeometry()); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(clr, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); rg.computeVertexNormals();
  const road = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ vertexColors: true, map: ASPHALT, side: THREE.DoubleSide })); road.castShadow = road.receiveShadow = true; scene.add(road);

  // rooftop city
  const L = {}, put = (kind, x, y, z, r = 0, a = 1, b = a, c = a, color) => (L[kind] ||= []).push({ x, y, z, r, a, b, c, color });
  const homes = [[], []], kites = [], clear = (x, z, r) => { for (let k = 0; k < T.n; k += 6) if (Math.hypot(T.x[k] - x, T.z[k] - z) < r) return false; return true; };
  for (let s = 0; s < T.n; s += touch ? 8 : 5) for (const sd of [-1, 1]) {
    const w = 8 + R() * 8, e = place(T, s, sd * (15 + R() * R() * 80)), x = e.x, z = e.z; if (!clear(x, z, w * .72 + 7)) continue;
    const near = Math.abs(e.y - place(T, s, 0, q).y) < 99, y = e.y - 2.5 - R() * 9, r = -e.th + (R() - .5) * .25, tint = pick(WALL); if (!near) continue;
    homes[R() * 2 | 0].push({ x, y: y - 32, z, r, a: w, b: 64, c: w, color: tint }); put('slab', x, y + .05, z, r, w * 1.02, .5, w * 1.02, '#ead9c6'); put('wall', x, y + .3, z, r, w * 1.02, 1.05, w * 1.02, tint);
    const spot = (a, b) => [x + (Math.cos(r) * a + Math.sin(r) * b) * w * .3, y + .3, z + (-Math.sin(r) * a + Math.cos(r) * b) * w * .3], k = R();
    if (k < .12) put('dome', x, y + .3, z, r, w * .34, w * .34, w * .34, pick(WALL)); else if (k < .26) put('chhatri', x, y + .3, z, r, w * .12, w * .12, w * .12, pick(WALL)); else {
      put(R() < .6 ? 'stair' : 'tree', ...spot(-.7, -.7), r, 1, 1, 1, pick(LEAF)); if (L.stair?.at(-1)?.x === spot(-.7, -.7)[0]) L.stair.at(-1).color = pick(WALL);
      put(pick(['tank', 'wash', 'wash', 'pots']), ...spot(.75, -.6), r + R() * .5); if (R() < .6) put(pick(['dish', 'pots', 'tank']), ...spot(-.75, .75), r + R() * 3);
      if (R() < (touch ? .35 : .55)) { const [fx, fy, fz] = spot(.3, .5), a = R() * 6.3; put('person', fx, fy, fz, a, 1.15, 1.15, 1.15, pick(KITE)); const kx = fx + Math.sin(a) * (9 + R() * 14), kz = fz + Math.cos(a) * (9 + R() * 14); kites.push({ x: kx, y: fy + 13 + R() * 24, z: kz, hx: fx, hy: fy + 2.3, hz: fz, r: R() * 6, k: 1 + R() * .9, color: pick(KITE) }); }
    }
  }
  const blocks = [], inst = (geo, m, all, shade = true) => { const by = new Map(); for (const e of all) { const k = Math.round(e.x / 90) + ':' + Math.round(e.z / 90); by.has(k) ? by.get(k).push(e) : by.set(k, [e]); } for (const list of by.values()) block(geo, m, list, shade); };
  const block = (geo, m, list, shade) => { const I = new THREE.InstancedMesh(geo, m, list.length); list.forEach((e, i) => { d.position.set(e.x, e.y, e.z); d.rotation.set(0, e.r || 0, 0); d.scale.set(e.a, e.b, e.c); d.updateMatrix(); I.setMatrixAt(i, d.matrix); I.setColorAt(i, col.set(e.color || PLAIN)); }); I.computeBoundingSphere(); I.castShadow = I.receiveShadow = shade; scene.add(I); keep(I); blocks.push(I); };
  const cube = keep(box(1, 1, 1)); homes.forEach((h, i) => inst(cube, new THREE.MeshLambertMaterial({ map: FACADES[i] }), h));
  for (let s = 20; s < T.n - 5; s += 26) if (T.road[s]) { const e = place(T, s, 0, q); put('leg', e.x, e.y - 21.5, e.z, -e.th, 1, 40, 1, '#f2a9b6'); }
  for (let s = 34; s < T.n - 20; s += 58) if (T.road[s] && T.rail[s]) { const e = place(T, s, 0, q); put('bunting', e.x, e.y, e.z, -e.th, T.w[s] + 1, 1, 1); }
  for (const k in L) inst(PROPS[k], painted({ side: k === 'bunting' ? THREE.DoubleSide : THREE.FrontSide }), L[k], k !== 'slab');

  // clouds in clumps, darker underneath
  const clouds = []; for (let s = -40; s < T.n + 60; s += touch ? 20 : 13) for (let i = 0; i < 2; i++) { const e = place(T, s, (R() - .5) * 460, q), x = e.x, y = e.y - 40 - R() * 12, z = e.z - (s > T.n ? s - T.n : 0), a = 12 + R() * 14; for (let k = 0; k < 5; k++) { const b = a * (.55 + R() * .6), dy = (R() - .3) * a * .35; clouds.push({ x: x + (R() - .5) * a * 2.6, y: y + dy, z: z + (R() - .5) * a * 2, a: b, b: b * .55, c: b, color: '#' + col.set(th.shade).lerp(C.clone().set(th.cloud), Math.min(1, .55 + (dy / a + .1) * 1.3)).getHexString() }); } }
  inst(keep(new THREE.IcosahedronGeometry(1, 1)), new THREE.MeshLambertMaterial(), clouds, false);

  // signboards, arches, rangoli, boost arrows
  const post = PROPS.leg; let sg = 0; for (let s = 70; s < T.n - 40; s += 74) { const sd = R() < .5 ? -1 : 1, e = place(T, s, sd * (T.w[s] / 2 + 6), q), x = e.x, y = e.y, z = e.z, r = -e.th - sd * .28; const g = new THREE.Group(), b = new THREE.Mesh(keep(new THREE.PlaneGeometry(8, 4)), new THREE.MeshLambertMaterial({ map: SIGNS[sg++ % SIGNS.length] })); b.position.set(0, 5.4, .16); const f = new THREE.Mesh(keep(bake([[box(8.4, 4.4, .24), '#5a3a5a', 0, 5.4], [box(.3, 30, .3), '#5a3a5a', -2.6, -11.6], [box(.3, 30, .3), '#5a3a5a', 2.6, -11.6]])), painted()); f.castShadow = true; g.add(f, b); g.position.set(x, y, z); g.rotation.y = r; scene.add(g); }
  const arch = (s, c1, c2) => { const e = place(T, s, 0, q), h = T.w[Math.floor(s)] / 2 + 1.1, P = []; for (const x of [-h, h]) { P.push([box(1.2, 5.6, 1.2), c1, x, 2.6], [box(1.5, .3, 1.5), '#fff1d8', x, 5.5], [half(.75, 16, 8), c2, x, 5.65, 0, 0, 0, 0, 1, 1.2, 1], [cyl(.03, .1, .6, 6), '#ffc83d', x, 6.8], [box(.7, 2.6, 1.26), '#fff1d8', x, 2.4], [box(.5, 2.3, 1.3), c2, x, 2.3]); } P.push([box(h * 2, .9, .7), c1, 0, 5.9], [box(h * 2, .16, .9), '#fff1d8', 0, 6.4], [box(h * 2, .16, .9), '#fff1d8', 0, 5.4]); for (let i = 0; i < 26; i++) { const t = i / 25 * 4 % 1, x = -h + .7 + (h * 2 - 1.4) * i / 25; P.push([ball(.2, 7, 5), i % 2 ? '#ff8a1f' : '#ffc02e', x, 5.25 - Math.sin(t * Math.PI) * .75, .4]); } for (let i = 0; i < 7; i++) P.push([box(.42, .42, .1), KITE[i], -h * .75 + i * h * .25, 5.9, .36, 0, 0, .785]);
    const g = new THREE.Mesh(keep(bake(P)), painted()); g.castShadow = true; g.position.set(e.x, e.y, e.z); g.rotation.y = -e.th; scene.add(g); };
  T.checks.slice(1).forEach(s => arch(s, '#1c9a94', '#ff7a4d')); arch(T.finish, '#e8347a', '#ffcf33');
  const rm = new THREE.MeshLambertMaterial({ map: RANGOLI, transparent: true, opacity: .92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), rgeo = keep(new THREE.PlaneGeometry(6.4, 6.4)); for (const s of [27, ...T.checks.slice(1).map(s => s - 9)]) if (T.road[Math.floor(s)] && Math.abs(T.y[Math.floor(s) + 3] - T.y[Math.floor(s) - 3]) < .2) { const e = place(T, s, 0, q), m = new THREE.Mesh(rgeo, rm); m.receiveShadow = true; m.position.set(e.x, e.y + .03, e.z); m.rotation.set(-HP, 0, -e.th); scene.add(m); }
  const chev = new THREE.Shape(); chev.moveTo(-2.6, -.5); chev.lineTo(0, 1); chev.lineTo(2.6, -.5); chev.lineTo(2.6, -1.3); chev.lineTo(0, .2); chev.lineTo(-2.6, -1.3); const cg = keep(new THREE.ShapeGeometry(chev)), cm = new THREE.MeshBasicMaterial({ color: '#5ffbe6', transparent: true, polygonOffset: true, polygonOffsetFactor: -3 });
  T.pads.forEach(k => { for (let i = 0; i < 3; i++) { const e = place(T, k.s + i * 1.9 - 1, 0, q), m = new THREE.Mesh(cg, cm); m.position.set(e.x, e.y + .05, e.z); m.rotation.set(-HP, 0, -e.th); scene.add(m); } });

  // hot-air balloons, crates, chai
  const balloons = []; for (let i = 0; i < 8; i++) { const e = place(T, 90 + i * 150 + R() * 60, (R() < .5 ? -1 : 1) * (45 + R() * 60), q), G = []; for (let k = 0; k < 12; k++) G.push([new THREE.SphereGeometry(7, 3, 16, k * Math.PI / 6, Math.PI / 6), [KITE[i % 8], '#fff1d8', KITE[(i + 3) % 8]][k % 3], 0, 0, 0, 0, 0, 0, 1, 1.12, 1]); G.push([cyl(3, 1.1, 3.2, 14), KITE[i % 8], 0, -8.2], [box(2.2, 1.6, 2.2), '#a8663c', 0, -12]); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) G.push([cyl(.04, .04, 2.2, 4), '#5a3a4a', x, -10.4, z]); const g = new THREE.Mesh(keep(bake(G)), painted()); g.position.set(e.x, e.y + 20 + R() * 28, e.z); g.userData.y = g.position.y; scene.add(g); balloons.push(g); }
  const pm = painted(), solid = (geo, sh) => { const m = new THREE.Mesh(geo, pm); m.castShadow = sh; scene.add(m); return m; };
  const crates = T.crates.map(() => solid(PROPS.crate, true)), chai = T.chai.map(c => { const e = place(T, c.s, c.u, q), m = solid(PROPS.chai, true); m.scale.setScalar(1.15); m.position.set(e.x, e.y + 1.1, e.z); m.userData.y = e.y + 1.1; return m; });
  const spools = T.spools.map(c => { const e = place(T, c.s, c.u, q), m = solid(PROPS.spool, true); m.scale.setScalar(.8); m.position.set(e.x, e.y + 1.15, e.z); m.userData.y = e.y + 1.15; return m; });

  // kites on strings, held by the people on the roofs
  const KI = kites.length ? new THREE.InstancedMesh(PROPS.kite, painted({ side: THREE.DoubleSide, emissive: '#553322', emissiveIntensity: .45 }), kites.length) : null, sp = new Float32Array(kites.length * 6), lg = keep(new THREE.BufferGeometry()); lg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  if (KI) { keep(KI); KI.frustumCulled = false; kites.forEach((k, i) => { KI.setColorAt(i, col.set(k.color)); sp.set([k.hx, k.hy, k.hz], i * 6); }); const ln = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5 })); ln.frustumCulled = false; scene.add(KI, ln); }
  // drifting marigold petals
  const PN = touch ? 90 : 220, pp = new Float32Array(PN * 3), pb = Array.from({ length: PN }, () => [Math.random() * 60, Math.random() * 26, Math.random() * 60, .6 + Math.random()]), pg = keep(new THREE.BufferGeometry()); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const petals = new THREE.Points(pg, new THREE.PointsMaterial({ color: T.theme === 1 ? '#ff8a3a' : '#ffd05a', size: .22 })); petals.frustumCulled = false; scene.add(petals);

  const mod = (a, n) => ((a % n) + n) % n;
  return {
    scene, sky, sun, light, crates, chai, spools, fog: th.fog,
    animate(now, cam, x, y, z, calm) {
      sky.position.copy(cam); for (const I of blocks) I.visible = I.boundingSphere.center.distanceTo(cam) - I.boundingSphere.radius < 400; const t = calm ? 0 : now;
      // keep the shadow area on the player, moved in whole pixels so edges don't shimmer
      const px = HALF * 2 / S, a = Math.round((x * SX.x + y * SX.y + z * SX.z) / px) * px, b = Math.round((x * SY.x + y * SY.y + z * SY.z) / px) * px, c = x * toSun.x + y * toSun.y + z * toSun.z;
      tgt.set(0, 0, 0).addScaledVector(SX, a).addScaledVector(SY, b).addScaledVector(toSun, c); sun.target.position.copy(tgt); sun.position.copy(tgt).addScaledVector(toSun, 130);
      if (KI) { kites.forEach((k, i) => { const w = t * .7 + k.r; d.position.set(k.x + Math.sin(w) * 1.6, k.y + Math.sin(w * 1.7) * 1.1, k.z + Math.cos(w * .8) * 1.2); d.rotation.set(-.35, Math.atan2(cam.x - k.x, cam.z - k.z), Math.sin(w * 1.3) * .35); d.scale.setScalar(k.k); d.updateMatrix(); KI.setMatrixAt(i, d.matrix); sp[i * 6 + 3] = d.position.x; sp[i * 6 + 4] = d.position.y; sp[i * 6 + 5] = d.position.z; }); KI.instanceMatrix.needsUpdate = true; lg.attributes.position.needsUpdate = true; }
      pb.forEach((q, i) => { pp[i * 3] = cam.x - 30 + mod(q[0] + t * q[3] * 1.5 - cam.x, 60); pp[i * 3 + 1] = cam.y - 11 + mod(q[1] - t * q[3] * 1.2 - cam.y, 26); pp[i * 3 + 2] = cam.z - 30 + mod(q[2] + Math.sin(t + i) * .8 - cam.z, 60); }); pg.attributes.position.needsUpdate = true;
      balloons.forEach((b, i) => { b.position.y = b.userData.y + Math.sin(t * .5 + i) * 2; b.rotation.y = t * .1 + i; }); cm.opacity = .65 + Math.sin(now * 8) * .3;
    },
    dispose() { own.forEach(o => o.dispose()); sun.shadow.map?.dispose(); scene.traverse(o => { if (o.material && !o.userData.keep) o.material.dispose(); }); scene.clear(); }
  };
}
