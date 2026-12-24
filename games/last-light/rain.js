// Falling rain round the camera, and spray where it hits the road
import * as THREE from 'three'; import { vec2, vec3, vec4, float, attribute, uniform, positionGeometry, cameraPosition, mrt, output, fract, normalize, cross, smoothstep, length, mix, positionWorld } from 'three/tsl'; import { W, U } from './env.js';
export function buildRain(scene, Q) {
  const n = Q.light ? 900 : 2600, B = 26, H = 14, p = [], r = [], I = []; for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random(), Math.random()]; for (const [x, y] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { p.push(x, y, 0); r.push(...a); } const k = i * 4; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('rnd', new THREE.Float32BufferAttribute(r, 4)); g.setIndex(I);
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }), a = attribute('rnd', 'vec4'), q = positionGeometry, c = cameraPosition, wind = vec3(.13, -1, .08), v = a.w.mul(3).add(8.5), t = U.time;
  const o = vec3(a.x.mul(B).add(t.mul(v).mul(.13)), a.y.mul(H).sub(t.mul(v)), a.z.mul(B).add(t.mul(v).mul(.08))), f = vec3(fract(o.x.sub(c.x).div(B)).sub(.5).mul(B), fract(o.y.sub(c.y).div(H)).sub(.5).mul(H), fract(o.z.sub(c.z).div(B)).sub(.5).mul(B)), w = f.add(c), dist = length(f), side = normalize(cross(wind, f.add(vec3(.001, 0, 0))));
  m.positionNode = w.add(side.mul(q.x).mul(dist.mul(.0006).add(.0022))).sub(wind.mul(q.y).mul(a.w.mul(.25).add(.42))); m.colorNode = vec3(.62, .68, .72); m.opacityNode = smoothstep(2.2, 4.2, dist).mul(smoothstep(13, 7, dist)).mul(q.y.oneMinus().mul(.6).add(.4)).mul(.30);
  m.mrtNode = mrt({ vel: vec4(0, 0, 0, 0) }); const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.renderOrder = 9; scene.add(s); return { tick() { } };
}
