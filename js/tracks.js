// Every track in the game. theme picks the scenery (themes.js); things says which obstacles turn up, and how often.
export const TRACKS = [
  {
    id: 'healthway', theme: 'orr', name: 'ORR solar cycle track', te: 'సోలార్ సైకిల్ ట్రాక్', from: 'TSPA Junction', to: 'Kollur', length: 2800, line: '#b9574c', tone: '#dd8a7c',
    // the junctions are those on the map board at the Narsingi hub, in their order; distances are shortened
    stops: [{ s: 0, name: 'TSPA Junction', short: 'TSPA', te: 'టీఎస్‌పీఏ' }, { s: 760, name: 'Narsingi Hub', short: 'Narsingi', te: 'నార్సింగి' }, { s: 1260, name: 'Kokapet', te: 'కోకాపేట' }, { s: 1900, name: 'Vattinagulapalli', short: 'Vattinagula', te: 'వట్టినాగులపల్లి' }, { s: 2800, name: 'Kollur', te: 'కొల్లూరు' }],
    open: [[-400, 36], [745, 835], [2762, 4000]], flyover: 790, bends: [[.34, 610, .4], [.2, 270, 1.1], [.09, 131, 2.2]], hills: [[2.6, 190, 0], [1.3, 83, 1]],
    zones: [[520, 'green'], [1080, 'homes'], [1960, 'towers'], [2420, 'rocks'], [9999, 'blocks']], things: { dog: 3, buffalo: 2, coconut: 2, chai: 2, goats: 2, breaker: 2, puddle: 1 },
  },
  {
    // no cycle track here: the riders share an ordinary two-way city road. half: half its width, shift: where the riders line up, potholes: metres between them
    id: 'boyenpally', theme: 'street', name: 'Secunderabad to Boyenpally', te: 'సికింద్రాబాద్ – బోయిన్‌పల్లి', from: 'Secunderabad', to: 'Boyenpally', length: 2600, line: '#e8b21c', tone: '#8d8f94', road: { half: 6.9, shift: -2.9, potholes: 34 },
    stops: [{ s: 0, name: 'Secunderabad', short: "Sec'bad", te: 'సికింద్రాబాద్' }, { s: 430, name: 'Clock Tower', short: 'Clock Twr', te: 'క్లాక్ టవర్' }, { s: 830, name: 'Patny', te: 'ప్యాట్నీ' }, { s: 1290, name: 'Paradise', te: 'ప్యారడైజ్' }, { s: 1940, name: 'Tadbund', te: 'తాడ్‌బండ్' }, { s: 2600, name: 'Boyenpally', te: 'బోయిన్‌పల్లి' }],
    open: [[-1e4, 1e4]], flyover: 1345, bends: [[.3, 480, .2], [.13, 170, 1.2], [.05, 83, .4]], hills: [[1.6, 260, 0], [.6, 110, 1]], zones: [[1400, 'market'], [1920, 'camp'], [9999, 'town']], things: { breaker: 6, buffalo: 2, dog: 2, goats: 1, barricade: 3, parked: 3, chai: 1, fruit: 1, corn: 1, puddle: 2, coconut: 1 },
  },
  {
    id: 'charminar', theme: 'old', name: 'Charminar and Old City', te: 'చార్మినార్', from: 'Madina', to: 'Mahbub Chowk', length: 2200, line: '#e0a94a', tone: '#b9b2a6',
    stops: [{ s: 0, name: 'Madina Circle', short: 'Madina', te: 'మదీనా' }, { s: 700, name: 'Pathergatti', te: 'పత్తర్‌గట్టి' }, { s: 1080, name: 'Charkaman', short: '', te: 'చార్ కమాన్' }, { s: 1400, name: 'Charminar', te: 'చార్మినార్' }, { s: 2200, name: 'Mahbub Chowk', short: 'Mahbub', te: 'మహబూబ్ చౌక్' }],
    open: [[-1e4, 1e4]], flyover: -9999, bends: [[.1, 420, .3], [.05, 170, 1.4]], hills: [[.7, 230, 0]], zones: [[9999, 'bazaar']], things: { bangles: 3, chai: 2, auto: 4, goats: 1, balloons: 2, fruit: 2, breaker: 2, dog: 1 },
  },
  {
    id: 'tankbund', theme: 'lake', name: 'Tank Bund', te: 'ట్యాంక్ బండ్', from: 'Secretariat', to: 'Ranigunj', length: 2400, line: '#4c9ac0', tone: '#8d96a6',
    stops: [{ s: 0, name: 'Secretariat', te: 'సచివాలయం' }, { s: 620, name: 'Tank Bund', te: 'ట్యాంక్ బండ్' }, { s: 1500, name: 'Kavadiguda', te: 'కవాడిగూడ' }, { s: 2400, name: 'Ranigunj', te: 'రాణిగంజ్' }],
    open: [[-1e4, 1e4]], flyover: -9999, bends: [[-.3, 760, .2], [.06, 240, 1]], hills: [[.5, 260, 0]], zones: [[9999, 'bund']], things: { balloons: 3, chai: 2, corn: 3, dog: 2, puddle: 2, breaker: 2, coconut: 1 },
  },
  {
    id: 'golconda', theme: 'fort', name: 'Golconda Fort', te: 'గోల్కొండ కోట', from: 'Fateh Darwaza', to: 'Qutb Shahi Tombs', length: 2500, line: '#c9914f', tone: '#cfae84',
    stops: [{ s: 0, name: 'Langar Houz', short: 'Langar', te: 'లంగర్ హౌజ్' }, { s: 420, name: 'Fateh Darwaza', short: 'Fateh', te: 'ఫతే దర్వాజా' }, { s: 1180, name: 'Bala Hissar', te: 'బాలా హిస్సార్' }, { s: 1760, name: 'Banjara Darwaza', short: 'Banjara', te: 'బంజారా దర్వాజా' }, { s: 2500, name: 'Qutb Shahi Tombs', short: 'Tombs', te: 'కుతుబ్ షాహీ సమాధులు' }],
    open: [[-1e4, 1e4]], flyover: -9999, bends: [[.42, 420, .2], [.2, 190, 1.3], [.1, 97, .4]], hills: [[5, 210, 0], [2, 88, 1]], zones: [[420, 'rocks'], [1760, 'fort'], [9999, 'rocks']], things: { goats: 4, buffalo: 3, auto: 2, coconut: 2, dog: 1, breaker: 1, puddle: 1 },
  },
];
export const LEVELS = {
  easy: { name: 'Easy', text: 'Few walkers, relaxed rivals', cruise: 11.2, gap: 44, every: 135, cross: .08, group: .1, pads: 11, cars: [13, 9], rivals: .92, miss: .5 },
  medium: { name: 'Medium', text: 'Busy track, quick rivals', cruise: 12.8, gap: 29, every: 92, cross: .22, group: .22, pads: 9, cars: [18, 12], rivals: 1.0, miss: .3 },
  hard: { name: 'Hard', text: 'Crowded, and nobody waits', cruise: 14.6, gap: 20, every: 64, cross: .34, group: .3, pads: 8, cars: [24, 16], rivals: 1.035, miss: .2 },
};
export const hash = (a, b = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
/** The track as a line. s: metres from the start; o: metres to the right of its middle. */
export class Route {
  constructor(def) {
    this.def = def; this.s0 = -400; const n = this.n = def.length + 1500; this.X = new Float32Array(n); this.Z = new Float32Array(n); this.Y = new Float32Array(n); this.D = new Float32Array(n); let x = 0, z = 0;
    for (let i = 0; i < n; i++) { const s = i + this.s0; let h = 0, y = 0; for (const [a, l, p] of def.bends) h += a * (Math.sin(s / l + p) - Math.sin(p)); for (const [a, l, p] of def.hills) y += a * Math.sin(s / l + p); this.D[i] = h; this.X[i] = x; this.Z[i] = z; this.Y[i] = y; x += Math.sin(h); z -= Math.cos(h); }
  }
  /** Fills out with x, y, z and yaw (the turn of a model that faces -z). */
  at(s, o, out) { const f = clamp(s - this.s0, 0, this.n - 2), i = f | 0, t = f - i, h = this.D[i] + (this.D[i + 1] - this.D[i]) * t; out.x = this.X[i] + (this.X[i + 1] - this.X[i]) * t + Math.cos(h) * o; out.z = this.Z[i] + (this.Z[i + 1] - this.Z[i]) * t + Math.sin(h) * o; out.y = this.Y[i] + (this.Y[i + 1] - this.Y[i]) * t; out.yaw = -h; return out; }
  slope(s) { const i = clamp(s - this.s0, 1, this.n - 3) | 0; return Math.atan((this.Y[i + 1] - this.Y[i - 1]) / 2); }
  roofed(s) { for (const [a, b] of this.def.open) if (s >= a && s < b) return false; return true; }
  zone(s) { return this.def.zones.find(z => s < z[0])[1]; }
}
