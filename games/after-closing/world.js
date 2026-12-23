import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { ROOM, BOXES, STALKERS } from './sim.js';
const { x: RX, z: RZ, h: H } = ROOM, C = c => new THREE.Color(c), rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
const FX = 3.5, SILK = ['#7d0f1c', '#0f4a3a', '#1b2f6b', '#a3480f', '#5a1450', '#b08a1e', '#8f1240', '#0e5560', '#3c6b1c', '#c2652a', '#40205e', '#a8a08c'];

// Box with texture coordinates in metres, so wood grain and plaster keep one scale everywhere.
function box(w, h, d, x, y, z, s = 1) {
  const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; g.translate(x, y, z);
  for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)], [U, V] = Math.abs(n.getY(i)) > 0.5 ? [a[0], a[2]] : Math.abs(n.getX(i)) > 0.5 ? [a[2], a[1]] : [a[0], a[1]]; u.setXY(i, U / s, V / s); }
  return g;
}
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// Silk with a woven gold border and small motifs. Returns colour and a metal/roughness map to match.
function sareeCloth(col, k) {
  const paint = metal => (c, w, h) => {
    const gold = metal ? '#0060ff' : '#c99a3a', base = metal ? '#008000' : col; c.fillStyle = base; c.fillRect(0, 0, w, h);
    if (!metal) for (let i = 0; i < w; i += 2) { c.fillStyle = `rgba(${i % 4 ? 255 : 0},${i % 4 ? 255 : 0},${i % 4 ? 255 : 0},.035)`; c.fillRect(i, 0, 1, h); }
    c.fillStyle = gold; for (let y = 24, r = 0; y < h - 100; y += 34, r++) for (let x = (r % 2) * 22 + 10; x < w; x += 44) { c.beginPath(); if (k % 3 === 0) { c.arc(x, y, 3.4, 0, 7); } else if (k % 3 === 1) { c.moveTo(x, y - 6); c.lineTo(x + 4, y); c.lineTo(x, y + 6); c.lineTo(x - 4, y); } else { c.ellipse(x, y, 2, 6, 0.6, 0, 7); } c.fill(); }
    const b = h - 92; c.fillRect(0, b, w, 5); c.fillRect(0, b + 10, w, 66); c.fillRect(0, h - 10, w, 6);
    c.fillStyle = base; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x + 16, b + 16); c.quadraticCurveTo(x + 30, b + 40, x + 16, b + 70); c.quadraticCurveTo(x + 2, b + 40, x + 16, b + 16); c.fill(); }
    c.fillStyle = gold; for (let x = 0; x < w; x += 32) { c.beginPath(); c.ellipse(x + 16, b + 46, 3, 11, 0, 0, 7); c.fill(); }
  };
  const map = canvas(256, 512, paint(false)), mr = canvas(256, 512, paint(true)); mr.colorSpace = THREE.NoColorSpace; return { map, mr };
}
// One saree hung over a rod: two falls of cloth with folds that deepen towards the hem.
function hung(len, w, seed) {
  const nu = 30, nv = 26, g = new THREE.PlaneGeometry(1, 1, nu, nv * 2), p = g.attributes.position, u = g.attributes.uv, f1 = 16 + seed % 5 * 3, ph = seed * 1.7;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) + 0.5, b = p.getY(i) * 2, side = b >= 0 ? 1 : -1, t = Math.abs(b), fall = side > 0 ? len : len * 0.93, d = 0.012 + t * 0.055;
    const fold = Math.sin(a * f1 + ph + side) * d + Math.sin(a * f1 * 0.43 + ph * 2.1 + t * 1.3) * d * 0.7, over = Math.min(1, t * 14);
    p.setXYZ(i, side * (0.03 * Math.sin(over * Math.PI / 2) + t * 0.075) + fold, 0.03 * Math.cos(over * Math.PI / 2) - Math.max(0, t - 0.03) * fall, (a - 0.5) * w * (1 - 0.1 * t * Math.sin(ph)));
    u.setXY(i, a * 0.9, 1 - t);
  }
  g.computeVertexNormals(); return g;
}
const LOADS = { saree: 'red-silk-saree', lehenga: 'red-bridal-lehenga', sherwani: 'mens-wedding-sherwani', anarkali: 'indian-anarkali-dress', head: 'mannequin-head', nude: 'female-display-mannequin', seated: 'sitting-display-mannequin', form: 'dress-form-mannequin', till: 'retail-cash-register', keys: 'keychain-with-keys', bag: 'paper-shopping-bag' };
const TEX = { floor: 'marble_01_diff', floorN: 'marble_01_nor_', wall: 'painted_plaster_wall_diff', wallN: 'painted_plaster_wall_nor_', wood: 'dark_wood_diff', velvetN: 'velour_velvet_nor_', silkN: 'crepe_satin_nor_' };
// Outfit height in metres, and where the blank head sits on its collar: y, z, tilt.
export const DRESS = { saree: { h: 1.5, y: 1.42, z: 0.0, tilt: 0.16 }, lehenga: { h: 1.5, y: 1.43, z: 0.0, tilt: 0.1 }, sherwani: { h: 1.58, y: 1.5, z: 0.0, tilt: 0.12 }, anarkali: { h: 1.48, y: 1.41, z: 0.0, tilt: 0.05 } };

// The site's security policy blocks blob: addresses, which GLTFLoader uses for built-in textures. Decode them directly instead.
const inlineImages = parser => {
  const cache = new Map(), decode = async i => { const d = parser.json.images[i], b = await parser.getDependency('bufferView', d.bufferView); const t = new THREE.Texture(await createImageBitmap(new Blob([b], { type: d.mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.needsUpdate = true; t.userData.mimeType = d.mimeType; return t; };
  parser.loadImageSource = i => { if (cache.has(i)) return cache.get(i).then(t => t.clone()); const p = decode(i); cache.set(i, p); return p; };
  return { name: 'inline-images' };
};

export async function createWorld(renderer, low, onLoad) {
  const scene = new THREE.Scene(); scene.background = C('#020203'); scene.fog = new THREE.FogExp2('#050507', 0.045);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.018; pm.dispose();
  const names = Object.keys(LOADS), tn = Object.keys(TEX), total = names.length + tn.length; let done = 0; const tick = v => { onLoad(++done / total); return v; };
  const gl = new GLTFLoader().register(inlineImages), tl = new THREE.TextureLoader(), M = {}, T = {};
  await Promise.all([...names.map(k => gl.loadAsync(`a/${LOADS[k]}.glb`).then(g => { M[k] = g.scene; tick(); })), ...tn.map(k => tl.loadAsync(`a/${TEX[k]}.webp`).then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = low ? 4 : 8; if (!k.endsWith('N')) t.colorSpace = THREE.SRGBColorSpace; T[k] = t; tick(); }))]);
  const mat = o => new THREE.MeshStandardMaterial(o), S = (g, m, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; scene.add(x); return x; };
  const wood = mat({ map: T.wood, roughness: 0.42, color: '#b58a70' }), brass = mat({ color: '#b98b3c', metalness: 1, roughness: 0.28, envMapIntensity: 3 }), steel = mat({ color: '#8a8d90', metalness: 0.9, roughness: 0.42, envMapIntensity: 3 }), plaster = mat({ map: T.wall, normalMap: T.wallN, color: '#cdb596', roughness: 0.92 }), white = mat({ color: '#9b958c', roughness: 0.95 });
  // Shell
  S(box(RX * 2, 0.1, RZ * 2, 0, -0.05, 0, 2.6), mat({ map: T.floor, normalMap: T.floorN, roughness: 0.3, color: '#c4b69e', envMapIntensity: 0.35 }), false);
  S(mergeGeometries([box(0.2, H, RZ * 2, -RX - 0.1, H / 2, 0, 2.4), box(0.2, H, RZ * 2, RX + 0.1, H / 2, 0, 2.4), box(RX * 2, H, 0.2, 0, H / 2, -RZ - 0.1, 2.4), box(RX - 1.5, H, 0.2, -(RX + 1.5) / 2, H / 2, RZ + 0.1, 2.4), box(RX - 1.5, H, 0.2, (RX + 1.5) / 2, H / 2, RZ + 0.1, 2.4), box(3, H - 2.4, 0.2, 0, (H + 2.4) / 2, RZ + 0.1, 2.4), box(0.1, H, 1.7, -3.25, H / 2, -6.15, 2.4)]), plaster);
  S(mergeGeometries([box(RX * 2, 0.1, RZ * 2, 0, H + 0.05, 0), box(0.7, 0.12, RZ * 2, -RX + 0.35, H - 0.06, 0), box(0.7, 0.12, RZ * 2, RX - 0.35, H - 0.06, 0), box(RX * 2, 0.12, 0.7, 0, H - 0.06, -RZ + 0.35), box(RX * 2, 0.12, 0.7, 0, H - 0.06, RZ - 0.35)]), white, false);
  // Wall shelves full of folded sarees
  const W = [], fold = [], trim = [];
  for (const [side, z0, z1] of [[-1, -4.9, 4.6], [1, -4.4, 3.4]]) {
    const len = z1 - z0, zc = (z0 + z1) / 2, x = side * (RX - 0.275); W.push(box(0.03, 2.5, len, side * (RX - 0.015), 1.25, zc, 1.3), box(0.55, 0.1, len, x, 0.05, zc, 1.3), box(0.55, 0.09, len, x, 2.5, zc, 1.3));
    const n = Math.round(len / 1.55); for (let i = 0; i <= n; i++) W.push(box(0.55, 2.4, 0.04, x, 1.25, z0 + 0.02 + (len - 0.04) * i / n, 1.3));
    for (const y of [0.52, 0.96, 1.42, 1.88]) W.push(box(0.53, 0.035, len, x, y, zc, 1.3));
    for (const y of [0.12, 0.54, 0.98, 1.44, 1.9]) for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
      const z = z0 + len * (i + (k + 0.5) / 4) / n; if (rnd() < 0.1 || (Math.abs(y - 0.98) < 0.01 && [[1, -3.2], [-1, -2.4], [1, 2.4]].some(q => q[0] === side && Math.abs(q[1] - z) < 0.3))) continue;
      const m = 2 + Math.floor(rnd() * 5), c = Math.floor(rnd() * SILK.length); for (let q = 0; q < m; q++) { const o = new THREE.Object3D(); o.position.set(x - side * (0.03 + rnd() * 0.02), y + 0.028 + q * 0.054, z + (rnd() - 0.5) * 0.02); o.rotation.y = (rnd() - 0.5) * 0.07; o.updateMatrix(); fold.push([o.matrix.clone(), C(SILK[rnd() < 0.5 ? c : Math.floor(rnd() * SILK.length)]).multiplyScalar(0.45 + rnd() * 0.4)]); o.translateX(-side * 0.186); o.updateMatrix(); if (rnd() < 0.75) trim.push(o.matrix.clone()); }
    }
  }
  const pad = new THREE.CapsuleGeometry(0.026, 0.3, 3, 8); pad.rotateX(Math.PI / 2); pad.scale(7.4, 1, 1);
  const silkMat = mat({ roughness: 0.42, normalMap: T.silkN, envMapIntensity: 2 }), fm = new THREE.InstancedMesh(pad, silkMat, fold.length); fold.forEach(([m, c], i) => { fm.setMatrixAt(i, m); fm.setColorAt(i, c); }); fm.receiveShadow = true; scene.add(fm);
  const tm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.02, 0.3), brass, trim.length); trim.forEach((m, i) => tm.setMatrixAt(i, m)); scene.add(tm);
  // Counter, podium, stool, trial room, frames
  W.push(box(2.3, 0.06, 0.62, 3.45, 1.03, 5.3, 1.3), box(2.26, 1.0, 0.56, 3.45, 0.5, 5.3, 1.3), box(3.0, 0.14, 0.12, 0, 2.72, -6.95, 1.3), box(3.0, 0.14, 0.12, 0, 0.12, -6.95, 1.3), box(0.14, 2.7, 0.12, -1.43, 1.4, -6.95, 1.3), box(0.14, 2.7, 0.12, 1.43, 1.4, -6.95, 1.3), box(0.36, 0.05, 0.36, -4.5, 0.45, -6.5, 1.3));
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) W.push(box(0.04, 0.44, 0.04, -4.5 + a * 0.14, 0.22, -6.5 + b * 0.14, 1.3));
  S(mergeGeometries(W), wood);
  const pod = S(new THREE.CylinderGeometry(0.66, 0.7, 0.28, 48), mat({ color: '#4a0d17', roughness: 0.75, normalMap: T.velvetN })); pod.position.y = 0.14; const ring = S(new THREE.TorusGeometry(0.67, 0.018, 8, 64), brass); ring.rotation.x = Math.PI / 2; ring.position.y = 0.28;
  // Hanging sarees on brass rails
  const cloth = [[], [], [], [], [], []], rails = [];
  for (const b of BOXES.slice(2, 6)) { const x = (b[0] + b[2]) / 2, z0 = b[1], z1 = b[3]; for (const z of [z0 + 0.05, z1 - 0.05]) { const g = new THREE.CylinderGeometry(0.02, 0.02, 2.05, 10); g.translate(x, 1.02, z); rails.push(g, box(0.5, 0.03, 0.05, x, 0.015, z)); } const r = new THREE.CylinderGeometry(0.018, 0.018, z1 - z0, 10); r.rotateX(Math.PI / 2); r.translate(x, 2.02, (z0 + z1) / 2); rails.push(r);
    for (let i = 0; i < 6; i++) { const g = hung(1.72 + rnd() * 0.12, 0.5, Math.floor(rnd() * 50)); g.translate(x, 2.03, z0 + 0.29 + i * (z1 - z0 - 0.58) / 5); cloth[Math.floor(rnd() * 6)].push(g); } }
  S(mergeGeometries(rails.map(g => g.index ? g.toNonIndexed() : g)), brass);
  cloth.forEach((g, i) => { if (!g.length) return; const { map, mr } = sareeCloth(SILK[[0, 1, 2, 4, 5, 6][i]], i); S(mergeGeometries(g), mat({ map, metalnessMap: mr, roughnessMap: mr, metalness: 1, roughness: 0.85, side: THREE.DoubleSide, normalMap: T.silkN, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 2 })); });
  const cur = hung(2.15, 0.86, 7); cur.rotateY(Math.PI / 2); cur.scale(1, 1, 0.6); cur.translate(-4.57, 2.2, -5.3); S(cur, mat({ color: '#5d0b18', roughness: 0.85, normalMap: T.velvetN, side: THREE.DoubleSide })); const cr = new THREE.CylinderGeometry(0.016, 0.016, 1.8, 8); cr.rotateZ(Math.PI / 2); cr.translate(-4.1, 2.22, -5.3); S(cr, brass);
  // Text signs
  const sign = (w, h, x, y, z, ry, bg, fg, lines, glow) => { const t = canvas(512, Math.round(512 * h / w), (c, a, b) => { c.fillStyle = bg; c.fillRect(0, 0, a, b); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach(([s, f, yy]) => { c.font = f; c.fillText(s, a / 2, b * yy); }); }), m = S(new THREE.PlaneGeometry(w, h), mat({ map: t, roughness: 0.6, emissive: glow ? '#ffffff' : '#000', emissiveMap: glow ? t : null, emissiveIntensity: glow || 0 }), false); m.position.set(x, y, z); m.rotation.y = ry; return m; };
  sign(0.95, 0.26, 0, 2.62, RZ - 0.03, Math.PI, '#180203', '#ff4a38', [['EXIT  निकास', '600 78px Rozha One', 0.54]], 2.4);
  sign(0.9, 0.24, -3.7, 2.42, -5.22, 0, '#3a0911', '#d8b066', [['Trial room', '72px Rozha One', 0.54]]);
  sign(0.3, 0.12, FX, 2.02, -RZ + 0.13, 0, '#d9b21c', '#17130a', [['MAIN FUSE', '600 84px Hind', 0.56]]);
  // Shutter: slats that roll up
  const slats = new THREE.Group(), sg = new THREE.CylinderGeometry(0.055, 0.055, 3, 10, 1, false, 0, Math.PI); sg.rotateZ(Math.PI / 2); const sm = new THREE.InstancedMesh(mergeGeometries([sg]), mat({ color: '#6f7376', metalness: 0.75, roughness: 0.5, envMapIntensity: 3, side: THREE.DoubleSide }), 26), o = new THREE.Object3D(); for (let i = 0; i < 26; i++) { o.position.set(0, 0.05 + i * 0.095, 0); o.rotation.y = 0; o.updateMatrix(); sm.setMatrixAt(i, o.matrix); } sm.castShadow = sm.receiveShadow = true; const back = new THREE.Mesh(new THREE.BoxGeometry(3, 2.5, 0.02), mat({ color: '#4b4e51', metalness: 0.7, roughness: 0.55 })); back.position.set(0, 1.25, 0.05); slats.add(sm, back); slats.position.z = RZ + 0.1; scene.add(slats);
  S(box(3.2, 0.34, 0.3, 0, 2.56 + 0.12, RZ + 0.12), steel).visible = false;
  // Street outside, only seen once the shutter lifts
  const street = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: canvas(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1526'); g.addColorStop(0.55, '#3a5270'); g.addColorStop(0.62, '#2c2c30'); g.addColorStop(1, '#1b1a1c'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const r = 4 + rnd() * 16, a = c.createRadialGradient(0, 0, 0, 0, 0, r); a.addColorStop(0, ['#ffd58a', '#ff9e4d', '#bfe0ff'][i % 3]); a.addColorStop(1, 'transparent'); c.setTransform(1, 0, 0, 1, rnd() * w, h * (0.35 + rnd() * 0.25)); c.fillStyle = a; c.fillRect(-r, -r, r * 2, r * 2); } }), color: '#8a8a8a', fog: false })); street.position.set(0, 1.6, RZ + 3.2); street.rotation.y = Math.PI; scene.add(street); S(box(8, 0.1, 4, 0, -0.06, RZ + 2.05, 2), mat({ color: '#3b3a3a', roughness: 0.6 }), false);
  // Fuse box
  const fb = new THREE.Group(), fbm = mat({ color: '#50616a', metalness: 0.5, roughness: 0.5, envMapIntensity: 2 }); fb.add(new THREE.Mesh(box(0.5, 0.7, 0.12, 0, 0, 0), fbm), new THREE.Mesh(box(0.05, 0.9, 0.05, 0, 0.9, -0.02), steel)); const lever = new THREE.Mesh(box(0.05, 0.26, 0.05, 0, 0.1, 0), mat({ color: '#a51717', roughness: 0.4 })); lever.position.set(0.1, 0, 0.09); lever.rotation.x = 2.5; const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), new THREE.MeshStandardMaterial({ color: '#200', emissive: '#ff2418', emissiveIntensity: 5 })); lamp.position.set(-0.14, 0.22, 0.07); fb.add(lever, lamp); fb.position.set(FX, 1.5, -RZ + 0.07); fb.traverse(m => { m.castShadow = m.receiveShadow = true; }); scene.add(fb);
  // Ceiling: tube lights and two fans
  const tubes = [], tl4 = []; for (const [x, z] of [[-3.4, -2.5], [3.4, -2.5], [-3.4, 2.5], [3.4, 2.5], [0, 5], [0, -5]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.2, 10).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#cfd6d8', emissive: '#e9f4ff', emissiveIntensity: 0 })); m.position.set(x, H - 0.09, z); scene.add(m); S(box(0.09, 0.05, 1.25, x, H - 0.035, z), white, false); tubes.push(m); }
  for (const [x, z] of [[0, -4], [0, 0.6], [0, 5]]) { const l = new THREE.PointLight('#e6f0ff', 0, 14, 1.7); l.position.set(x, H - 0.4, z); scene.add(l); tl4.push(l); }
  const fans = [-2.6, 2.6].map(z => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 20), steel), new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 8).translate(0, 0.2, 0), steel)); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(box(0.62, 0.012, 0.13, 0.42, 0, 0), white); b.rotation.set(0.12, i * 2.094, 0, 'YXZ'); g.add(b); } g.position.set(0, H - 0.4, z); g.traverse(m => { m.castShadow = true; }); scene.add(g); return g; });
  // Mirror
  const mirror = new Reflector(new THREE.PlaneGeometry(2.72, 2.5), { textureWidth: low ? 384 : 1024, textureHeight: low ? 352 : 940, color: '#8f9694', multisample: low ? 0 : 4, clipBias: 0.003 }); mirror.position.set(0, 1.4, -RZ + 0.03); scene.add(mirror);
  // Models
  for (const k in M) M[k].traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.material.envMapIntensity = 1.6; for (const t of ['map', 'normalMap', 'roughnessMap']) if (m.material[t]) m.material[t].anisotropy = 8; } });
  const fit = (src, h) => { const g = src.clone(), b = new THREE.Box3().setFromObject(g), k = h / (b.max.y - b.min.y), o = new THREE.Group(); g.scale.multiplyScalar(k); g.position.multiplyScalar(k); g.position.y -= b.min.y * k; o.add(g); return o; };
  const put = (k, h, x, y, z, ry = 0) => { const g = fit(M[k], h); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };
  // The blank head, cut above its display base so the neck drops into a collar.
  M.head.updateMatrixWorld(true); let hm; M.head.traverse(m => { if (m.isMesh) hm = m; }); const hg = hm.geometry.clone().toNonIndexed(); hg.applyMatrix4(new THREE.Matrix4()); { const P = hg.attributes.position, q = new Float32Array(P.count * 3), v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(hm.matrixWorld); q.set([v.x, v.y, v.z], i * 3); } hg.setAttribute('position', new THREE.BufferAttribute(q, 3)); const keep = []; for (let i = 0; i < P.count; i += 3) if (Math.max(q[i * 3 + 1], q[i * 3 + 4], q[i * 3 + 7]) > -0.66) keep.push(i, i + 1, i + 2); hg.setIndex(keep); }
  const porcelain = hm.material.clone(); porcelain.color = C('#d9d2c6'); porcelain.roughness = 0.55; porcelain.envMapIntensity = 2.2;
  const HS = 0.178, dressed = (k) => { const d = DRESS[k], g = fit(M[k], d.h), head = new THREE.Group(), m = new THREE.Mesh(hg, porcelain); m.castShadow = m.receiveShadow = true; m.scale.setScalar(HS); m.position.y = 0.66 * HS - 0.03; head.add(m); head.position.set(0, d.y, d.z); head.rotation.x = d.tilt; g.add(head); g.userData.head = head; scene.add(g); return g; };
  const stalkers = STALKERS.map(s => dressed(s.id)), ana = dressed('anarkali'); ana.position.set(0, 0.28, 0);
  const nude = put('nude', 1.76, -4.55, 0, 5.0, 2.4); nude.visible = false; put('seated', 1.35, -4.1, 0, 5.8, 2.5); put('form', 1.55, 1.75, 0, -6.4, 0.5); put('till', 0.3, 3.9, 1.06, 5.3, Math.PI); put('bag', 0.36, 2.75, 1.06, 5.28, 2.8); put('bag', 0.42, 4.3, 0, 6.5, 0.6); put('bag', 0.42, 3.9, 0, 6.62, 0.2);
  const key = put('keys', 0.2, 0, 0, 0); key.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.emissive = C('#ffb84a'); m.material.emissiveIntensity = 0.06; } });
  // Lights that never move: the exit sign's red spill and faint street light
  const exit = new THREE.PointLight('#ff2a18', 2.2, 7, 1.8); exit.position.set(0, 2.45, RZ - 0.35); scene.add(exit); const sky = new THREE.HemisphereLight('#5f7391', '#1a1410', 0.24); scene.add(sky);
  const outside = new THREE.SpotLight('#9fc0ff', 0, 16, 0.62, 0.8, 1.4); outside.position.set(0, 2.6, RZ + 3); outside.target.position.set(0, 0, RZ - 5); scene.add(outside, outside.target);
  // Torch: a real reflector pattern, a warm bounce where it lands, and dust in the beam
  const cookie = canvas(256, 256, (c, w) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, w); const g = c.createRadialGradient(128, 128, 0, 128, 128, 126); for (let i = 0; i <= 24; i++) { const q = i / 24, v = Math.pow(1 - q, 1.5) * 0.45 + Math.exp(-q * q * 9) * 0.55, n = Math.round(255 * Math.min(1, v) * (q > 0.96 ? 0 : 1)); g.addColorStop(q, `rgb(${n},${Math.round(n * 0.97)},${Math.round(n * 0.92)})`); } c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const torch = new THREE.SpotLight('#ffe9c8', 0, 24, 0.68, 0.6, 1.05); torch.map = cookie; torch.castShadow = true; torch.shadow.mapSize.setScalar(low ? 512 : 1024); torch.shadow.camera.near = 0.12; torch.shadow.camera.far = 16; torch.shadow.bias = -0.0006; torch.shadow.normalBias = 0.015; torch.shadow.radius = 3; scene.add(torch, torch.target);
  const bounce = new THREE.PointLight('#ffd9ab', 0, 6, 1.6); scene.add(bounce);
  const dn = low ? 120 : 320, dp = new Float32Array(dn * 3); for (let i = 0; i < dn; i++) dp.set([(rnd() - 0.5) * 6, rnd() * 2.8, (rnd() - 0.5) * 6], i * 3); const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { o: { value: new THREE.Vector3() }, d: { value: new THREE.Vector3() }, k: { value: 0 }, t: { value: 0 }, px: { value: 1 } }, vertexShader: 'uniform vec3 o,d;uniform float t,px;varying float a;void main(){vec3 p=position;p.x+=sin(t*.13+p.z*3.)*.3;p.y=mod(p.y-t*.02+sin(t*.2+p.x*4.)*.05,2.8);p.xz=mod(p.xz-o.xz+3.,6.)-3.+o.xz;vec3 v=p-o;float l=length(v);a=smoothstep(.86,.97,dot(v/l,d))*smoothstep(.25,.7,l)/(1.+l*l*.7);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*clamp(3.2/-m.z,1.,5.);}', fragmentShader: 'uniform float k;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.9,.74)*a*k*smoothstep(.5,.1,r),1.);}' })); dust.frustumCulled = false; scene.add(dust);
  return { scene, torch, bounce, dust, tubes, lamps: tl4, fans, slats, lever, lamp, exit, sky, outside, stalkers, ana, nude, key, mirror, porcelain };
}
