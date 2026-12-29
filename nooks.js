// Gives the rooms of a mine their own look: a nook in the back wall with something big in it, other ground, another color of crystal, other things lying about.
// What there is to see is in looks.js. How a mine uses it:
//   const D = new Dress(A, 'cut', seed, rooms, off)    after the tunnels and before A.rock: picks a look for each room and cuts the nooks. off(x, z): how far that is from the paths. keep: gates, and { x, z, r } what else needs its room
//   A.rock({ ..., flat: D.flat })                      the back of a nook is a straight wall
//   D.fill()                                           after the floor: lays the ground, builds what stands in the nooks, and shuts the cells it stands on
//   D.crystals(spot, n)                                the pale crystals, the first one of a room beside its nook. They don't count as lantern light
import * as THREE from 'three';
import { glow } from './geo.js';
import { LOOKS } from './looks.js';
import { prop } from './props.js';
import { drift, rnd } from './tex.js';
const len = Math.hypot;

// where a nook is, with its own directions: u along the wall, v out of it into the room. Only the two walls that face the camera get one. k: how much narrower than planned
export class Nook {
  constructor(A, { x, z, side, w, k }) { Object.assign(this, { A, b: A.b, x, z, w, k, t: side ? Math.PI / 2 : 0, side }); }
  at(u, v) { u *= this.k; return this.side ? [this.x + v, this.z - u] : [this.x + u, this.z + v]; }
  box(m, u, y, v, w, h, d, { turn = 0, ...o } = {}) { const [x, z] = this.at(u, v); this.b.box(m, x, y, z, turn ? w : w * this.k, h, d, { turn: this.t + turn, ...o }); }
  // one of props.js, in the middle of the nook. v: how far out
  prop(name, v, { sx = 1, ...o } = {}) { const [x, z] = this.at(0, v); prop(this.b, name, x, z, { ry: this.t, sx: sx * this.k, side: this.side, group: this.A.group, ...o }); }
  shape(m, g, u, y, v, { turn = 0, ...o } = {}) { const [x, z] = this.at(u, v); this.b.shape(m, g, x, y, z, { turn: this.t + turn, ...o }); }
}

export class Dress {
  constructor(A, mine, seed, rooms, off, keep = []) {
    const L = LOOKS[mine], R = rnd(seed * 31 + 7), names = Object.keys(L.rooms); Object.assign(this, { A, R, rooms, L, off, flat: [], nooks: [] }); A.dress = this;
    // every look comes once before one comes twice, and rooms that lie next to each other differ
    let left = []; const own = (r) => L[r.id] || (r.kind === 'nook' || r.kind === 'start' ? {} : null), plain = rooms.filter(r => !own(r)), near = (r, n) => plain.some(o => o !== r && o.look === n && len(o.x - r.x, o.z - r.z) < 17);
    for (const r of rooms) if (own(r)) { r.look = r.id; r.has = own(r); } for (const r of plain) { if (!left.length) left = names.map(n => [n, R()]).sort((p, q) => p[1] - q[1]).map(p => p[0]); const i = Math.max(0, left.findIndex(n => !near(r, n))); r.look = left.splice(i, 1)[0]; r.has = L.rooms[r.look]; }
    for (const r of rooms) { const { build, w = 4, d = 1 } = r.has; if (!build) continue; for (const n of w > 4 ? [w, w - 1, 4, 3] : [4, 3]) { const f = this.find(r, n, d, keep); if (f) { this.cut(f); r.nook = new Nook(A, { ...f, k: n / w }); this.nooks.push(r); break; } } }
  }
  // the best stretch of back wall for a nook w cells wide: clear of the tunnels, in view, with rock left behind it
  find(r, w, d, keep) {
    const { A, R, off } = this; let best = null;
    for (const side of [0, 1]) { const c = side ? r.z : r.x, o = Math.floor(side ? r.x : r.z), half = side ? r.rz : r.rx, deep = side ? r.rx : r.rz, shut = (p, l) => side ? A.solid(l, p) : A.solid(p, l), to = (p, l) => side ? [l, p] : [p, l];
      for (let p0 = Math.floor(c - half); p0 + w <= Math.ceil(c + half); p0++) {
        const tops = []; for (let p = p0; p < p0 + w; p++) { let l = o; if (shut(p, l)) { tops.push(null); continue; } while (!shut(p, l - 1) && l > o - deep - 4) l--; tops.push(l); }
        const open = tops.filter(l => l !== null); if (open.length < w - 1) continue; const lo = Math.min(...open); if (Math.max(...open) - lo > 3 || lo < o - deep - 2) continue;
        const rock = (l) => { for (let p = p0 - 1; p <= p0 + w; p++) for (const j of [1, 2]) if (!shut(p, l - j)) return false; return l > 2; }, L = [lo - d, lo - 1, lo].find(rock); if (L === undefined) continue;
        const mine = (x, z) => { const [p, l] = side ? [z, x] : [x, z]; return p >= p0 && p < p0 + w && l >= L && l < L + d + 2; }; let clear = 9, bad = false;
        for (let p = p0 - .4; p <= p0 + w + .4 && !bad; p += .6) for (const l of [L + .3, L + d, L + d + .6]) { const [x, z] = to(p, l); clear = Math.min(clear, off(x, z)); if (keep.some(g => len(g.x - x, g.z - z) < (g.r || 3.3))) bad = true; } if (bad || clear < 2) continue;
        let seen = 0; for (const u of [.15, .5, .85]) { const [x, z] = to(p0 + w * u, L + d); let ok = 1; for (let t = .3; t < 2; t += .2) if (A.solid(x + t * .743, z + t * .743) && !mine(x + t * .743, z + t * .743)) ok = 0; seen += ok; } if (seen < 2) continue;
        const score = seen + Math.min(clear, 4) * .4 - Math.abs(p0 + w / 2 - c) * .25 + (lo - L) * .5 + R() * 1.4; if (!best || score > best.score) { const [x, z] = to(p0 + w / 2, L); best = { score, x, z, side, w, d, L, p0, tops }; } } }
    return best;
  }
  cut(f) {
    const { A } = this, { side, w, d, L, p0, tops } = f, set = (p, l, v) => side ? A.set(l, p, v) : A.set(p, l, v); f.tops.forEach((t, i) => { for (let l = L; l < (t ?? L + d + 1); l++) set(p0 + i, l, 0); }); f.shut = () => { for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) set(p0 + i, L + j, 1); };
    (this.shuts ||= []).push(f.shut); this.flat.push(side ? [L, p0, L, p0 + w] : [p0, L, p0 + w, L]); for (let u = .3; u < w; u += .7) for (let v = .5; v < d + .4; v += .8) { const [x, z] = side ? [L + v, p0 + u] : [p0 + u, L + v]; A.laid.push({ x, z, r: .75 }); }
  }
  fill() {
    const { A, R } = this, by = new Map(); for (const r of this.rooms) if (r.has.floor) { const [m, tint, sound] = r.has.floor, k = m + tint; if (!by.has(k)) by.set(k, { m, tint, sound, rooms: [] }); by.get(k).rooms.push(r); }
    // the ground of a room ends in the ways that lead out of it, in no regular line
    for (const f of by.values()) A.patches(f.m, (x, z) => { let k = 0; for (const r of f.rooms) { const e = len((x - r.x) / (r.rx + 1.2), (z - r.z) / (r.rz + 1.2)); if (e < 1.3) k = Math.max(k, .5 + (.82 - e) * 1.6 + (drift(x * .8, z * .8, 17) - .5) * .9); } return k; }, { tint: f.tint, sound: f.sound || f.m, y: .022 });
    for (const r of this.rooms) r.has.lay?.(A, r); for (const r of this.nooks) A.b.whole(() => r.has.build(r.nook, R)); for (const s of this.shuts || []) s();
  }
  // things that lie about in this room, by its look. false: this look has none of its own
  bit(r, x, z, R) { const f = r.has.bit; if (!f) return false; this.A.b.whole(() => { this.A.round.push({ x, z, r: f(this.A.b, x, z, R) }); }); return true; }
  crystals(spot, count, color, { ok = () => true, power = 3 } = {}) {
    const { A } = this, points = [], tints = [], P0 = new THREE.Object3D(), put = ({ x, z }, hue) => { const c = new THREE.Color(hue).lerp(new THREE.Color('#ffffff'), .3); for (let i = 0; i < 4; i++) { P0.position.set(x + Math.cos(i * 2) * .22, .2, z + Math.sin(i * 2) * .22); P0.rotation.set(Math.sin(i * 2) * .5, i, -Math.cos(i * 2) * .5); P0.scale.set(.09 + .05 * (i % 2), .4 + .22 * ((i * 7) % 3), .09 + .05 * (i % 2)); P0.updateMatrix(); points.push(P0.matrix.clone()); tints.push(c); } A.light({ x, y: .9, z, color: hue, power, range: 6, flicker: .03 }); A.round.push({ x, z, r: .25 }); };
    for (const r of this.rooms) for (let n = count(r), i = 0; i < n; i++) { const hue = r.has.hue || color; if (!i && r.nook) { const N = r.nook, e = N.w / 2 / N.k + .35 / N.k, p = [[-e, 1.1], [e, 1.1], [-e, 1.7], [e, 1.7], [-e, .6], [e, .6]].map(([u, v]) => N.at(u, v)).map(([x, z]) => ({ x, z })).find(p => [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]].every(([i, j]) => !A.solid(p.x + i, p.z + j)) && !A.round.some(c => len(c.x - p.x, c.z - p.z) < c.r + .8) && this.off(p.x, p.z) > 1.7 && ok(p) && !A.cuts(p.x, p.z) && A.shows(p.x, p.z, 1)); if (p) { put(p, hue); continue; } } const p = spot(r); if (p && !p.full && ok(p)) put(p, hue); }
    const all = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 5), glow('#ffffff', 1.05), points.length); points.forEach((m, i) => { all.setMatrixAt(i, m); all.setColorAt(i, tints[i]); }); A.group.add(all);
  }
}
