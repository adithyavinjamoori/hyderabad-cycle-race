// People: bodies with 22 bones, posed by arithmetic (no animation files). Riders pedal, walkers walk; feet and hands are placed by two-bone reach.
import * as THREE from '../vendor/three.module.min.js';
import { clamp } from './tracks.js';
const PAR = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20], NB = 30, V3 = THREE.Vector3, Qt = THREE.Quaternion;
const un64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
export function bodyGeometry(d) {
  const n = d.n, g = new THREE.BufferGeometry(), q = new Uint16Array(un64(d.p).buffer), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = d.lo[i % 3] + q[i] / 65535 * d.span;
  const N = new Int8Array(un64(d.N).buffer), N4 = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) N4[i * 4 + j] = N[i * 3 + j];
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N4, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(un64(d.u).buffer), 2, true)); g.setAttribute('skinWeight', new THREE.BufferAttribute(un64(d.w), 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(un64(d.b), 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(un64(d.i).buffer), 1)); g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 1.6); return g;
}
const P = Array.from({ length: NB }, () => new V3()), R = Array.from({ length: NB }, () => new Qt()), a = new V3(), b = new V3(), c = new V3(), d = new V3(), e = new V3(), f = new V3(), q1 = new Qt(), q2 = new Qt(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), eu = new THREE.Euler(), AX = new V3(1, 0, 0);
const X = new V3(), Y = new V3(), Zv = new V3();
/** Turn that takes direction d0 with side n0 to d1 with side n1. */
function turn(d0, n0, d1, n1, out) { X.copy(d0).normalize(); Zv.crossVectors(X, n0).normalize(); Y.crossVectors(Zv, X); m1.makeBasis(X, Y, Zv); X.copy(d1).normalize(); Zv.crossVectors(X, n1).normalize(); Y.crossVectors(Zv, X); m2.makeBasis(X, Y, Zv); q1.setFromRotationMatrix(m1).invert(); return out.setFromRotationMatrix(m2).multiply(q1); }
export class Person {
  constructor(def, geo, mat) {
    this.J = def.J.map(j => new V3(...j)); this.f = def.fing; const sk = this.sk = new THREE.Skeleton(Array.from({ length: NB }, () => new THREE.Bone())); sk.update = () => {}; sk.computeBoneTexture(); this.out = sk.boneTexture.image.data;
    const o = this.mesh = new THREE.SkinnedMesh(geo, mat); o.bindMode = THREE.DetachedBindMode; o.bind(sk, new THREE.Matrix4()); o.matrixAutoUpdate = false; o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; this.head = new THREE.Matrix4(); this.k = def.H / 1.78;
  }
  rot(i, x, y, z) { R[i].setFromEuler(eu.set(x, y, z)); if (PAR[i] >= 0) R[i].premultiply(R[PAR[i]]); this.joint(i); }
  joint(i) { const p = PAR[i]; if (p >= 0) P[i].copy(this.J[i]).sub(this.J[p]).applyQuaternion(R[p]).add(P[p]); }
  /** Bends the limb that starts at bone i so that its end is at T; pole is where the knee or elbow points. */
  reach(i, T, pole, rest) {
    const J = this.J; this.joint(i); a.copy(J[i + 1]).sub(J[i]); b.copy(J[i + 2]).sub(J[i + 1]); const A = a.length(), B = b.length(); c.copy(T).sub(P[i]); const D = Math.min(c.length(), (A + B) * .998); c.normalize(); const h = clamp((A * A + D * D - B * B) / (2 * A * D), -1, 1), x = A * h, y = A * Math.sqrt(1 - h * h); d.copy(pole).addScaledVector(c, -pole.dot(c)).normalize(); e.copy(c).multiplyScalar(x).addScaledVector(d, y); f.copy(c).multiplyScalar(D).sub(e); const cc = e.clone(), dd = f.clone(); turn(a, rest, cc, pole, R[i]); this.joint(i + 1); turn(b, rest, dd, pole, R[i + 1]); this.joint(i + 2);
  }
  finish(curl = .35) {
    for (let h = 0; h < 2; h++) { const F = this.f?.[h], hand = h ? 13 : 9, k = 24 + h * 2; if (F) { a.set(...F[2]); let p = this.J[hand]; for (let j = 0; j < 2; j++) { const at = b.set(...F[j]), par = j ? k : hand; P[k + j].copy(at).sub(p).applyQuaternion(R[par]).add(P[par]); R[k + j].copy(R[par]).multiply(q2.setFromAxisAngle(a, curl * (h ? 1 : 1) * (j ? 1.25 : 1))); p = j ? p : at.clone(); } } else { R[k].copy(R[hand]); P[k].copy(P[hand]); R[k + 1].copy(R[hand]); P[k + 1].copy(P[hand]); } }
    const O = this.out; for (let i = 0; i < NB; i++) { let r = R[i], p = P[i], j; if (i < 22) j = this.J[i]; else if (i < 24) { r = R[i === 22 ? 9 : 13]; p = P[i === 22 ? 9 : 13]; j = this.J[i === 22 ? 9 : 13]; } else if (i < 28) { const F = this.f?.[(i - 24) >> 1]; j = F ? c.set(...F[(i - 24) & 1]) : this.J[i < 26 ? 9 : 13]; } else { r = R[5]; p = P[5]; j = this.J[5]; }
      m1.makeRotationFromQuaternion(r); const E = m1.elements; d.copy(j).applyQuaternion(r); E[12] = p.x - d.x; E[13] = p.y - d.y; E[14] = p.z - d.z; O.set(E, i * 16); if (i === 5) this.head.copy(m1); } this.sk.boneTexture.needsUpdate = true;
  }
  /** On a bicycle. s: { crank, stand (0..1), lean, look, tuck, hurt, cheer } */
  ride(s) {
    const J = this.J, st = s.stand, tk = s.tuck, sw = Math.sin(s.crank) * .035 * (1 + st * 1.6); P[0].set(sw * .5, .985 + st * .07 + Math.abs(Math.sin(s.crank)) * .008, .235 - st * .13); R[0].setFromEuler(eu.set(-.5 - tk * .16, 0, sw * 1.4)); const br = .1;
    this.rot(1, -.17 - tk * .08, 0, 0); this.rot(2, -.13 - tk * .06, 0, -sw); this.rot(3, -br, 0, -sw); this.rot(4, .36 + tk * .1, s.look * .4, 0); this.rot(5, .42 + tk * .18, s.look * .5, 0); this.rot(6, 0, 0, 0); this.rot(10, 0, 0, 0);
    if (s.cheer > .01) { for (const [i, k] of [[7, -1], [11, 1]]) { const T = new V3(k * .42, P[i === 7 ? 6 : 10].y + .55, P[6].z - .1 + .05 * Math.sin(s.crank * 2)); this.reach(i, T, new V3(k, 0, .4), new V3(0, 0, 1)); R[i + 2].copy(R[i + 1]); } }
    else for (const [i, k] of [[7, -1], [11, 1]]) { this.reach(i, HAND.set(k * .262, 1.045, -.435), POLE.set(k * .75, -.7, .25), BACK); turn(a.copy(J[i + 2]).sub(J[i + 1]), b.set(-k, 0, 0), c.set(-k * .12, -.35, -1), d.set(-k * .1, -1, .3), R[i + 2]); }
    for (const [i, k, ph] of [[14, -1, Math.PI], [18, 1, 0]]) { const w = s.crank + ph, py = .29 - .17 * Math.sin(w) , pz = .05 - .17 * Math.cos(w), tip = -.12 - .2 * Math.max(0, Math.cos(w + .6)); this.reach(i, HAND.set(k * .115, py + .118 - tip * .04, pz + .115), POLE.set(k * .1, .25, -1), FWD); R[i + 2].setFromEuler(eu.set(tip, 0, 0)); this.rot(i + 3, 0, 0, 0); this.joint(i + 3); }
    this.finish(1.15);
  }
  /** On foot. s: { ph, go (0..1.6), hop, look, wave, phone } */
  walk(s) {
    const g = s.go, w = s.ph, sn = Math.sin(w), run = clamp(g - 1, 0, 1), sq = s.hop || 0; P[0].copy(this.J[0]); P[0].y += -.018 * g - .02 * g * Math.cos(2 * w) + sq * .16; P[0].x += .014 * sn * g; R[0].setFromEuler(eu.set(-.03 - run * .1, .09 * sn * g, .025 * sn * g)); this.rot(1, 0, -.04 * sn * g, 0); this.rot(2, -.02, -.05 * sn * g, 0); this.rot(3, .02, -.07 * sn * g, 0); this.rot(4, .02, s.look * .5, 0); this.rot(5, .02, s.look * .6, 0); this.rot(6, 0, 0, 0); this.rot(10, 0, 0, 0);
    for (const [i, k, A] of [[7, -1, 1], [11, 1, -1]]) { const up = s.cheer ? 2.5 + .25 * k * s.cheer : sq > .02 ? 1.3 : 0, phone = s.phone && k > 0; this.rot(i, (phone ? .55 : A * sn * .42 * g) + up * .6, 0, k * (.05 + up * .6)); this.rot(i + 1, phone ? 1.75 : .22 + run * 1.1 + .12 * g * (1 + A * sn) + up * .5, 0, phone ? -.35 * k : 0); this.rot(i + 2, 0, 0, 0); }
    for (const [i, A] of [[14, -1], [18, 1]]) { const p = w + (A > 0 ? 0 : Math.PI), th = Math.sin(p), kn = Math.max(0, Math.cos(p)) ** 1.4; this.rot(i, (.43 * th + .06) * g * (1 + run * .25) + kn * .22 * g + sq * .5, 0, 0); this.rot(i + 1, -(.08 + .92 * kn * (1 + run * .6)) * Math.min(1, g) - sq * .9, 0, 0); this.rot(i + 2, (.1 * th + .25 * kn - .28 * Math.max(0, -th) * (1 - kn)) * g, 0, 0); this.rot(i + 3, 0, 0, 0); }
    this.finish(.4);
  }
}
const HAND = new V3(), POLE = new V3(), BACK = new V3(0, 0, 1), FWD = new V3(0, 0, -1);

/** A person frozen in a pose, as an ordinary shape: for crowds and statues, which cost next to nothing. */
export function frozen(person, geo) { const g = new THREE.BufferGeometry(), n = geo.attributes.position.count, A = geo.attributes, P = new Float32Array(n * 3), N = new Float32Array(n * 3), O = person.out, v = new V3(), w = new V3(); for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0; v.fromBufferAttribute(A.position, i); w.fromBufferAttribute(A.normal, i); for (let j = 0; j < 4; j++) { const k = A.skinWeight.getComponent(i, j); if (!k) continue; const o = A.skinIndex.getComponent(i, j) * 16; x += k * (O[o] * v.x + O[o + 4] * v.y + O[o + 8] * v.z + O[o + 12]); y += k * (O[o + 1] * v.x + O[o + 5] * v.y + O[o + 9] * v.z + O[o + 13]); z += k * (O[o + 2] * v.x + O[o + 6] * v.y + O[o + 10] * v.z + O[o + 14]); a += k * (O[o] * w.x + O[o + 4] * w.y + O[o + 8] * w.z); b += k * (O[o + 1] * w.x + O[o + 5] * w.y + O[o + 9] * w.z); c += k * (O[o + 2] * w.x + O[o + 6] * w.y + O[o + 10] * w.z); } P.set([x, y, z], i * 3); N.set([a, b, c], i * 3); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', A.uv.clone()); g.setIndex(geo.index.clone()); return g; }
