// Pixel art drawn by code. No DOM in here, so the same art runs in the browser and in Node (tools/sheet.mjs).
//   Px      one picture: a colour layer and a glow layer (glowing pixels ignore the dark)
//   sheet   many pictures in one texture: every animation, in every direction, frame by frame
const hex = {};
export const rgb = (c) => hex[c] || (hex[c] = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
export class Px {
  constructor(w, h) { this.w = w; this.h = h; this.c = new Uint8ClampedArray(w * h * 4); this.g = new Uint8ClampedArray(w * h * 4); }
  has(x, y) { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < this.w && y < this.h && this.c[(y * this.w + x) * 4 + 3] > 0; }
  // colours are '#rrggbb'. null erases. Coordinates are rounded; anything outside the picture is skipped
  set(x, y, col, glow = false) {
    x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    if (col === null) { this.c[i + 3] = this.g[i + 3] = this.g[i] = this.g[i + 1] = this.g[i + 2] = 0; return; }
    const [r, g, b] = rgb(col); this.c[i] = r; this.c[i + 1] = g; this.c[i + 2] = b; this.c[i + 3] = 255;
    this.g[i] = glow ? r : 0; this.g[i + 1] = glow ? g : 0; this.g[i + 2] = glow ? b : 0; this.g[i + 3] = 255;
  }
  glow(x, y, col) { this.set(x, y, col, true); }
  rect(x, y, w, h, col, glow) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, col, glow); }
  // centre and radii. A radius of 2.5 round a centre at x.5 gives an even width
  ellipse(cx, cy, rx, ry, col, glow) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, col, glow); }
  line(x0, y0, x1, y1, col, thick = 1, glow = false) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (thick <= 1) this.set(x, y, col, glow); else this.rect(Math.round(x - (thick - 1) / 2), Math.round(y - (thick - 1) / 2), thick, thick, col, glow); } }
  poly(pts, col, glow) { const ys = pts.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) this.set(x, y, col, glow); } }
  // recolour what is already there: only touches pixels that are drawn
  tint(x, y, w, h, from, to) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.has(i, j)) { const k = (Math.round(j) * this.w + Math.round(i)) * 4, f = rgb(from); if (this.c[k] === f[0] && this.c[k + 1] === f[1] && this.c[k + 2] === f[2]) this.set(i, j, to); } }
  // a 1 px line round the whole figure (corners left open, so it stays soft). Call it last
  outline(col) { const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.has(x, y) && (this.has(x - 1, y) || this.has(x + 1, y) || this.has(x, y - 1) || this.has(x, y + 1))) add.push([x, y]); for (const [x, y] of add) this.set(x, y, col); }
  // draw another picture on top
  blit(p, ox = 0, oy = 0, flip = false) { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const s = (y * p.w + (flip ? p.w - 1 - x : x)) * 4; if (!p.c[s + 3]) continue; const X = x + ox, Y = y + oy; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue; const d = (Y * this.w + X) * 4; for (let k = 0; k < 4; k++) { this.c[d + k] = p.c[s + k]; this.g[d + k] = p.g[s + k]; } } }
}
// sheet({ w, h, foot, dirs: ['f', 'b'], anims: { walk: { n: 6, fps: 10, loop: true, draw(p, i, dir) {} } } })
//   foot = how many px the ground line is above the bottom edge of the frame. The figure stands at x = w / 2
//   dirs: 'f' faces the camera and a little to the RIGHT, 'b' faces away and a little to the RIGHT. The game mirrors both for left
//   -> { w, h, foot, cols, rows, c, g (whole texture), anims: { walk: { n, fps, loop, row: { f, b } } } }
//   The pictures are drawn when c or g is first asked for, not on loading: all of them together would take hundreds of megabytes. frame() draws a single one, free() lets go of them until the next time
export function sheet({ w, h, foot = 4, dirs = ['f', 'b'], anims }) {
  const names = Object.keys(anims), cols = Math.max(...names.map(n => anims[n].n)), rows = names.length * dirs.length, out = {}; let all = null;
  names.forEach((name, a) => { const an = anims[name]; out[name] = { n: an.n, fps: an.fps || 8, loop: an.loop !== false, row: Object.fromEntries(dirs.map((dir, d) => [dir, a * dirs.length + d])) }; });
  const frame = (name, i, dir) => { const p = new Px(w, h); anims[name].draw(p, i, dir); return p; }, draw = () => { if (!all) { all = new Px(w * cols, h * rows); for (const name of names) for (const dir of dirs) for (let i = 0; i < anims[name].n; i++) all.blit(frame(name, i, dir), i * w, out[name].row[dir] * h); } return all; };
  return { w, h, foot, dirs, cols, rows, tw: w * cols, th: h * rows, anims: out, frame, get c() { return draw().c; }, get g() { return draw().g; }, get drawn() { return !!all; }, free() { all = null; } };
}
