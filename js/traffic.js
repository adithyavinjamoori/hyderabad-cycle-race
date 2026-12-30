// Moving traffic that shares the road with the riders. Rules only, no drawing (things.js draws it), so like race.js it can be played out in Node.
// Only tracks with a road (def.road in tracks.js) have it. dir: 1 goes our way and keeps left, -1 comes towards us on the right.
import { hash, clamp } from './tracks.js';
// type: which model (see Fleet in things.js). L, W: half length and half width, m. v: usual speed and spread, m/s
export const TYPES = [
  { type: 0, kind: 'car', L: 1.93, W: .93, v: [6.2, 2] }, { type: 1, kind: 'car', L: 2.07, W: .95, v: [6.4, 2] }, { type: 2, kind: 'car', L: 2.25, W: 1.0, v: [6.4, 2.2] }, { type: 3, kind: 'car', L: 2.35, W: .98, v: [6.4, 2] },
  { type: 4, kind: 'car', L: 2.74, W: 1.15, v: [5.8, 1.6] }, { type: 5, kind: 'auto', L: 1.35, W: .68, v: [5.4, 2] }, { type: 6, kind: 'bus', L: 5.25, W: 1.27, v: [5.2, 1.2] }, { type: 7, kind: 'bike', L: 1.0, W: .36, v: [7.4, 2.4] }, { type: 8, kind: 'bike', L: .95, W: .38, v: [6.6, 2] },
];
const MIX = [7, 5, 0, 8, 1, 5, 7, 3, 6, 8, 5, 7, 2, 1, 7, 4], AHEAD = 330, BACK = 90, LOOP = AHEAD + BACK, IN = 1.85, OUT = 4.9, RIDER = .27;
const LANES = { car: [IN, OUT], auto: [IN, OUT, 3.4], bus: [OUT], bike: [IN, 3.4, OUT, .75, 6.05] };

export class Traffic {
  constructor(race) {
    this.race = race; this.cars = []; this.pass = 0; this.horn = 0; this.wink = 0; const seed = race.seed, D = race.D;
    for (const [dir, n] of [[1, D.cars[0]], [-1, D.cars[1]]]) for (let j = 0; j < n; j++) {
      const i = this.cars.length, r = k => hash(seed * 71 + i, k + 400), T = TYPES[MIX[(j + (dir < 0 ? 5 : 0) + seed) % MIX.length]], lanes = LANES[T.kind], side = -dir; let top = T.v[0] + T.v[1] * r(1); if (dir < 0) top *= 1.3; else if (T.kind === 'bike' && r(2) < .4) top = D.cruise * (1.16 + .16 * r(3)); // the boys on Pulsars overtake everybody
      const o = side * lanes[Math.floor(r(4) * Math.min(3, lanes.length))], c = { i, ...T, hit: 'crash', dir, side, top, v: 0, o, to: o, vo: 0, s: -BACK + (j + r(5) * .8) * LOOP / n, halt: 0, think: r(6), slow: false, look: Math.floor(r(7) * 64), near: 9, met: false, fast: top > D.cruise };
      if (c.s > -16 && c.s < 26) c.s += 44; this.settle(c, 7); this.cars.push(c);
    }
  }
  /** Moves c along until it stands clear of all the others. */
  settle(c, step) { for (let k = 0; k < 40 && this.cars.some(q => q !== c && Math.abs(q.s - c.s) < q.L + c.L + 5 && Math.abs(q.o - c.o) < q.W + c.W + .2); k++) c.s += step; }
  /** How far to whoever is next in front of c, were it at o, and how fast they go. */
  front(c, o) {
    let gap = 60, v = 99; const R = this.race, see = (s, at, L, W, sp) => { const d = (s - c.s) * c.dir; if (d <= 0 || d > 60 || Math.abs(at - o) > W + c.W + .15) return; const g = d - L - c.L; if (g < gap) { gap = g; v = sp; } };
    for (const q of this.cars) if (q !== c && q.dir === c.dir) see(q.s, q.o, q.L, q.W, q.v);
    for (const r of R.all) if (r.dash <= 0) see(r.s, r.o, .9, RIDER, Math.max(0, r.v * c.dir));
    for (const w of this.folk) see(w.s, w.o, .3, .45, 0); for (const t of this.beasts) see(t.s, t.o, .7, t.W + .25, 0);
    return { gap, v };
  }
  /** Is there room beside c to move over to o? */
  free(c, o) { const near = (s, at, L, W) => Math.abs(s - c.s) < L + c.L + 2.5 && Math.abs(at - o) < W + c.W + .25; return !this.cars.some(q => q !== c && near(q.s, q.o, q.L, q.W)) && !this.race.all.some(r => near(r.s, r.o, 3.5, RIDER)); }
  /** Would moving over to o squeeze c into someone right beside it? */
  squeeze(c, o) { const hit = (s, at, L, W) => Math.abs(s - c.s) < L + c.L + .3 && Math.abs(at - o) < W + c.W + .1 && Math.abs(at - o) < Math.abs(at - c.o); return this.cars.some(q => q !== c && hit(q.s, q.o, q.L, q.W)) || this.race.all.some(r => r.dash <= 0 && hit(r.s, r.o, .8, RIDER)); }
  /** People on foot do not step into the side of a passing vehicle. */
  blocks(w, vo) { return this.cars.some(c => Math.abs(c.s - w.s) < c.L + 1 && (c.o - w.o) * vo > 0 && Math.abs(c.o - w.o) < c.W + .8); }
  update(dt) {
    const R = this.race, me = R.me; this.pass = 0; if (!R.going) return; const close = q => q.s > me.s - BACK - 20 && q.s < me.s + AHEAD + 20; this.horn -= dt; this.wink -= dt; const odd = this.beat = (this.beat | 0) + 1;
    if (odd % 6 === 1) this.look(close); const { parked, humps } = this;
    for (const c of this.cars) {
      if (c.s < me.s - BACK - (c.fast ? 150 : 0)) { c.s = me.s + AHEAD; this.fresh(c, 9); } else if (c.s > me.s + AHEAD + 170) { c.s = me.s - BACK; this.fresh(c, -9); } // settled ones may stand a little further out, so there is slack on both sides
      const f = c.f && (odd + c.i) % 2 ? c.f : c.f = this.front(c, c.o); c.slow = f.gap < 14 && f.v < c.top - 1; c.halt = Math.max(0, c.halt - dt);
      if ((c.think -= dt) <= 0) { const h = hash(c.i * 17 + R.seed, Math.floor(R.t * 3)); c.think = .45 + .5 * h; const L = LANES[c.kind]; if (c.slow && c.halt === 0) { let best = f.gap + 7, to = null; for (const l of L) { const o = l * c.side; if (Math.abs(o - c.o) < .4 || !this.free(c, o)) continue; const g = this.front(c, o).gap; if (g > best) { best = g; to = o; } } if (to !== null) c.to = to; } else if (c.kind === 'auto' && h < .14) { const o = c.side * L[Math.floor(h * 21)]; if (this.free(c, o)) c.to = o; } } // autos also change lane for no reason at all
      let lim = 9; for (const t of parked) if (t.o * c.side > 0 && Math.abs(t.s - c.s + -c.dir * 5) < c.L + t.L + 8) lim = Math.min(lim, Math.abs(t.o) - t.W - c.W - .15); const to = c.side * clamp(c.to * c.side, .5, lim); c.vo = clamp((to - c.o) * 1.7, -1.7, 1.7) * Math.min(1, c.v / 2); const stuck = Math.abs(c.vo) > .02 && this.squeeze(c, c.o + c.vo * dt); if (stuck) c.vo = 0; c.o += c.vo * dt;
      let want = c.top; if (stuck && Math.abs(c.o) > lim + .1) want = 1.5; if (f.gap < 45) want = Math.min(want, Math.max(0, f.v + (f.gap - 1.6) * .9)); for (const b of humps) { const d = (b.s - c.s) * c.dir; if (d > -c.L && d < c.L + 16) want = Math.min(want, 3.6 + Math.max(0, d - c.L - 3) * .5); }
      if (c.dir < 0 && me.end === null && me.hurt <= 0 && c.halt === 0 && Math.abs(me.o - c.o) < c.W + .6 && c.s > me.s) want = Math.max(want, c.top * .55); if (c.halt > 0) want = 0;
      c.v = Math.max(0, c.v + clamp((want - c.v) * 2.4, -9, 2.6) * dt); c.s += c.dir * c.v * dt;
      const ds = c.s - me.s, lane = Math.abs(c.o - me.o) < c.W + .7; this.pass = Math.max(this.pass, 1 - Math.abs(ds) / 26); if (this.horn < 0 && me.end === null && lane && (c.dir < 0 ? ds > 10 && ds < 48 : ds < -3 && ds > -13 && c.v > me.v)) { this.horn = 2.2 + 2 * hash(c.i, Math.floor(R.t)); R.say('horn', c); }
    }
  }
  /** Who and what stands about near the riders. Once every few steps is enough. */
  look(close) { const R = this.race, T = R.things.filter(t => t.kind !== 'pothole' && !t.gone && close(t)); this.folk = R.walkers.filter(w => close(w) && Math.abs(w.o) < R.edge - .2); this.beasts = T.filter(t => t.kind === 'buffalo' || t.kind === 'dog' && !t.wait || t.kind === 'goats'); this.parked = T.filter(t => t.hit === 'crash' && Math.abs(t.o) > 5); this.humps = T.filter(t => t.kind === 'breaker'); }
  fresh(c, step) { this.settle(c, step); c.near = 9; c.met = false; c.to = c.o; c.halt = 0; c.f = null; }
  /** Rider r against every vehicle: a crash from the front or back, a push from the side. */
  touch(r, dt) {
    const me = r === this.race.me, E = this.race.edge; for (const c of this.cars) {
      const ds = c.s - r.s, long = Math.abs(ds) - c.L - .75, d = r.o - c.o, lap = c.W + RIDER - Math.abs(d); let away = Math.sign(d) || 1; if (Math.abs(c.o + away * (c.W + RIDER)) > E) away = -away;
      if (r.dash > 0) { if (ds > -c.L && ds < c.L + 24 && lap > -.25) r.o = clamp(r.o + away * 13 * dt, -E, E); continue; }
      if (long > 0) { if (me && c.near < 9) { if (c.near < .42 && !c.met && this.wink < 0 && Math.abs(r.v - c.dir * c.v) > 4) { this.wink = 3; r.close++; r.energy = Math.min(1, r.energy + .14); this.race.say('close', c); } c.near = 9; if (Math.abs(ds) > 20) c.met = false; } continue; }
      if (me) c.near = Math.min(c.near, -lap); if (lap <= 0) continue; const shut = r.v - c.dir * c.v;
      if (shut > 2.5 && r.safe <= 0 && ds > c.L * .5) { r.hurt = me ? 1.15 : .9; r.v = Math.min(r.v, 2); r.safe = 2.2; r.crashes++; c.halt = 1.3; c.v = Math.min(c.v, 2); if (me) { c.met = true; this.race.say('bump', c); } } else if (me && !c.met) { c.met = true; this.race.say('elbow'); }
      r.o = clamp(r.o + away * Math.min(lap, 5 * dt), -E, E); if (r.vo * away < 0) r.vo = 0;
    }
  }
  /** What a rival loses by steering for c at speed v. */
  risk(r, c, v) { let q = 0; for (const t of this.cars) { const ds = t.s - r.s, L = t.L + .9; if (ds < -L || ds > 75) continue; if (ds < L) { if (Math.min(r.o, c) - .35 < t.o + t.W && Math.max(r.o, c) + .35 > t.o - t.W) q += 7; continue; } const tt = (ds - L) / Math.max(.5, v - t.dir * t.v); if (tt > 2.7) continue; const at = r.o + clamp(c - r.o, -3.2 * tt, 3.2 * tt), air = Math.abs(t.o + t.vo * tt - at + r.jitter * .5) - RIDER - t.W; if (air < .22) q += (10 - tt * 3) * (air < .06 ? 1 : .5); } return q; }
}
