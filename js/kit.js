// Small tools for building shapes, pictures and materials in code.
import * as THREE from '../vendor/three.module.min.js';
export const U = { night: { value: 0 } };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), C = new THREE.Color();
/** Collects simple shapes into one. kind: 0 paint (takes the colour of the copy), 1 glass, 2 lamp, 3 signal, 4 dull, 5 metal. */
export class Shape {
  constructor() { this.p = []; this.n = []; this.c = []; this.k = []; this.i = []; }
  add(g, hex, kind = 4, m) { if (m) g.applyMatrix4(m); const at = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal; C.set(hex); for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(C.r, C.g, C.b); this.k.push(kind); } if (g.index) for (const j of g.index.array) this.i.push(at + j); else for (let i = 0; i < P.count; i++) this.i.push(at + i); g.dispose(); return this; }
  box(w, h, d, x, y, z, hex, kind, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), hex, kind, M.compose(V.set(x, y, z), Q.setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)).clone()); }
  rod(a, b, r, hex, kind, seg = 8, r2 = r) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(); Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return this.add(new THREE.CylinderGeometry(r2, r, l, seg, 1), hex, kind, M.compose(A.add(B).multiplyScalar(.5), Q, new THREE.Vector3(1, 1, 1)).clone()); }
  tube(L, r, hex, kind, n = 16, seg = 7) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(q => new THREE.Vector3(...q))), n, r, seg), hex, kind); }
  ball(r, x, y, z, hex, kind, sx = 1, sy = 1, sz = 1, seg = 12) { return this.add(new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7)), hex, kind, M.compose(V.set(x, y, z), Q.identity(), new THREE.Vector3(sx, sy, sz)).clone()); }
  ring(R, r, x, y, z, hex, kind, a = 8, b = 36) { return this.add(new THREE.TorusGeometry(R, r, a, b), hex, kind, M.compose(V.set(x, y, z), Q.setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1)).clone()); }
  build(uv = 0) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(this.k, 1)); g.setIndex(this.i); if (this.leg) { const L = new Float32Array(this.p.length / 3 * 2); for (const [a, b, sign, y] of this.leg) for (let i = a; i < b; i++) { L[i * 2] = sign; L[i * 2 + 1] = y; } g.setAttribute('aL', new THREE.BufferAttribute(L, 2)); } if (uv) { const T = []; for (let i = 0; i < this.p.length; i += 3) { const [x, y, z] = this.p.slice(i, i + 3), n = this.n.slice(i, i + 3).map(Math.abs); if (n[1] > .7) T.push(x * uv, z * uv); else if (n[0] > n[2]) T.push(z * uv, y * uv); else T.push(x * uv, y * uv); } g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); } return g; }
  /** What f adds becomes a leg: it swings about height y, in step with sign. */
  limb(sign, y, f) { const a = this.p.length / 3; f(this); (this.leg ??= []).push([a, this.p.length / 3, sign, y]); return this; }
  lathe(P, x, y, z, hex, kind, seg = 20, sx = 1, sz = 1) { return this.add(new THREE.LatheGeometry(P.map(q => new THREE.Vector2(...q)), seg), hex, kind, M.compose(V.set(x, y, z), Q.identity(), new THREE.Vector3(sx, 1, sz)).clone()); }
  /** A wall of w by h with a pointed arch cut through it, t thick; from the ground at x, y, z, turned by ry. */
  arch(w, h, t, ow, oh, x, y, z, hex, kind, ry = 0) { const s = new THREE.Shape(), k = oh * .56; s.moveTo(-w / 2, 0); s.lineTo(-ow / 2, 0); s.lineTo(-ow / 2, k); s.bezierCurveTo(-ow / 2, oh * .82, -ow * .16, oh * .93, 0, oh); s.bezierCurveTo(ow * .16, oh * .93, ow / 2, oh * .82, ow / 2, k); s.lineTo(ow / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); return this.add(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -t / 2), hex, kind, M.compose(V.set(x, y, z), Q.setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)).clone()); }
}
/** One material for vehicles, bicycles and street furniture: paint, glass, lamps and metal by the kind of each point. */
/** The same material for animals: legs swing with the copy's aT (phase, how far). */
export function furry() { const m = gloss(), f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aL; attribute vec2 aT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n if (aL.y > 0.) { float a = sin(aT.x) * aL.x * aT.y, c = cos(a), q = sin(a), y = position.y - aL.y; transformed.y = aL.y + y * c - position.z * 0. ; transformed.z = position.z + y * q; }'); }; m.customProgramCacheKey = () => 'furry'; return m; }
export function gloss(extra = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, ...extra });
  m.onBeforeCompile = s => { s.uniforms.uNight = U.night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK; varying float vK;').replace('#include <color_vertex>', `vK = aK; vColor = color;\n#ifdef USE_INSTANCING_COLOR\n if (aK < .5) vColor *= instanceColor;\n#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK; uniform float uNight;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vK < .5 ? .3 : vK < 1.5 ? .05 : vK < 3.5 ? .3 : vK < 4.5 ? .82 : .32;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vK < .5 ? .15 : vK > 4.5 ? .8 : vK > .5 && vK < 1.5 ? .5 : 0.;').replace('#include <emissivemap_fragment>', 'if (vK > 1.5 && vK < 3.5) totalEmissiveRadiance += vColor * (.25 + uNight * 3.);'); };
  m.customProgramCacheKey = () => 'gloss'; return m;
}
export function picture(w, h, draw, { repeat = true, srgb = true } = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
const Z = new THREE.Matrix4().makeScale(0, 0, 0);
/** Things that repeat along the track. A fixed number of copies leapfrogs ahead of the rider, so the work never grows with the length of the ride. place(s, k, matrix, i) sets the copy or returns false. */
export class Strip {
  constructor(scene, parts, { gap, ahead, behind = 24, per = 1, place, tint, cast = false, receive = false }) {
    this.gap = gap; this.behind = behind; this.per = per; this.place = place; this.tint = tint; this.n = Math.ceil((ahead + behind) / gap) + 1; this.cur = new Int32Array(this.n).fill(-1e9); this.m = new THREE.Matrix4();
    this.mesh = parts.map(([g, m]) => { const q = new THREE.InstancedMesh(g, m, this.n * per); q.frustumCulled = false; q.castShadow = cast; q.receiveShadow = receive; if (tint) q.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.n * per * 3).fill(1), 3); scene.add(q); return q; });
  }
  update(s) { const k0 = Math.ceil((s - this.behind) / this.gap); let any = false; for (let k = k0; k < k0 + this.n; k++) { const slot = ((k % this.n) + this.n) % this.n; if (this.cur[slot] === k) continue; this.cur[slot] = k; any = true; for (let i = 0; i < this.per; i++) { const ok = this.place(k * this.gap, k, this.m, i) !== false; for (const q of this.mesh) { q.setMatrixAt(slot * this.per + i, ok ? this.m : Z); if (this.tint && ok) { q.setColorAt(slot * this.per + i, this.tint(k, i, C)); q.instanceColor.needsUpdate = true; } } } } if (any) for (const q of this.mesh) q.instanceMatrix.needsUpdate = true; }
  show(v) { for (const q of this.mesh) q.visible = v; }
}
