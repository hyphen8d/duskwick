// Pixel textures for the 3D world, drawn by code. 20 px cover one world unit, the same as the sprites.
import * as THREE from 'three';
import { rgb } from './art/kit.js';
export const N = 40; // px per texture (2 units)
export const rnd = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const hash = (x, z, k = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(k, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function make(draw, seed = 7) {
  const d = new Uint8Array(N * N * 4), r = rnd(seed), wrap = (v) => ((Math.round(v) % N) + N) % N;
  const set = (x, y, c) => { const i = (wrap(y) * N + wrap(x)) * 4, [a, b, e] = rgb(c); d[i] = a; d[i + 1] = b; d[i + 2] = e; d[i + 3] = 255; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
  const blob = (x, y, s, c) => { for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (i * i + j * j <= s * s + r() * 2) set(x + i, y + j, c); };
  draw({ set, rect, blob, r, pick: (a) => a[Math.floor(r() * a.length)] });
  const t = new THREE.DataTexture(d, N, N); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}
const speckle = (g, base, tones, n) => { g.rect(0, 0, N, N, base); for (let i = 0; i < n; i++) g.set(g.r() * N, g.r() * N, g.pick(tones)); };
const bricks = (g, w, h, gap, tones, light, dark) => { g.rect(0, 0, N, N, gap); for (let y = 0, k = 0; y < N; y += h, k++) for (let x = 0; x < N; x += w) { const X = x + (k % 2) * w / 2, c = g.pick(tones); g.rect(X, y, w - 1, h - 1, c); g.rect(X, y + h - 2, w - 1, 1, light); g.rect(X, y, w - 1, 1, dark); if (g.r() < .4) g.set(X + 2 + g.r() * (w - 4), y + 1 + g.r() * (h - 3), dark); } };
const T = {
  grass: (g) => { speckle(g, '#4c7a4a', ['#558651', '#447045', '#5d9156'], 260); for (let i = 0; i < 34; i++) { const x = g.r() * N, y = g.r() * N; g.set(x, y, '#6fa45c'); g.set(x, y + 1, '#6fa45c'); g.set(x + 1, y, '#3d6641'); } },
  dirt: (g) => { speckle(g, '#8a6b4c', ['#94755a', '#7d5f45', '#9b7d5e'], 240); for (let i = 0; i < 12; i++) { const x = g.r() * N, y = g.r() * N; g.rect(x, y, 2, 1, '#b19a7c'); g.rect(x, y - 1, 2, 1, '#6a4f3c'); } },
  cobble: (g) => bricks(g, 8, 5, '#4a4650', ['#7c7884', '#86828c', '#726e7c'], '#9a96a0', '#625e6c'),
  stone: (g) => { speckle(g, '#5b5768', ['#64606f', '#524e60', '#6b6776'], 200); for (let i = 0; i < 9; i++) { const x = g.r() * N, y = g.r() * N; g.rect(x, y, 3, 1, '#7a7688'); g.rect(x, y - 1, 3, 1, '#45414f'); } for (let i = 0; i < 4; i++) { let x = g.r() * N, y = g.r() * N; for (let k = 0; k < 7; k++) { g.set(x, y, '#403c4a'); x += 1; y += g.r() < .5 ? 0 : g.r() < .5 ? 1 : -1; } } },
  rock: (g) => { g.rect(0, 0, N, N, '#5a5464'); let y = 0; while (y < N) { const h = 3 + Math.floor(g.r() * 5), c = g.pick(['#625c6c', '#544e5e', '#5c5666', '#4e485a']); for (let x = 0; x < N; x++) g.rect(x, y + Math.round(Math.sin(x / N * Math.PI * 2) * 1.2), 1, h, c); for (let x = 0; x < N; x++) if (g.r() < .75) { g.set(x, y + h - 1 + Math.round(Math.sin(x / N * Math.PI * 2) * 1.2), '#7a7486'); g.set(x, y + Math.round(Math.sin(x / N * Math.PI * 2) * 1.2), '#403a4b'); } y += h; } for (let i = 0; i < 30; i++) g.set(g.r() * N, g.r() * N, g.pick(['#847e90', '#3b3546'])); },
  top: (g) => speckle(g, '#1d1926', ['#221d2c', '#181420', '#2a2436'], 150),
  plank: (g) => { for (let x = 0; x < N; x += 8) { g.rect(x, 0, 8, N, g.pick(['#7a5438', '#835c3e', '#704c33'])); g.rect(x, 0, 1, N, '#4a3024'); g.rect(x + 1, 0, 1, N, '#946a48'); for (let k = 0; k < 7; k++) g.rect(x + 2 + g.r() * 5, g.r() * N, 1, 3 + g.r() * 4, '#5f402c'); } },
  beam: (g) => { g.rect(0, 0, N, N, '#5e3f2c'); for (let i = 0; i < 40; i++) g.rect(g.r() * N, g.r() * N, 1, 4, g.pick(['#6e4c36', '#4c3224'])); },
  plaster: (g) => { speckle(g, '#c9b595', ['#d3c1a3', '#bda888', '#c2ad8c'], 160); },
  tile: (g) => { for (let y = 0, k = 0; y < N; y += 5, k++) for (let x = 0; x < N; x += 5) { const X = x + (k % 2) * 2, c = g.pick(['#8a4a4a', '#944f4c', '#7d4346', '#9a5850']); g.rect(X, y, 5, 5, c); g.rect(X, y, 5, 1, '#5a2f3a'); g.rect(X, y + 1, 1, 3, '#a96258'); } },
  slate: (g) => { for (let y = 0, k = 0; y < N; y += 5, k++) for (let x = 0; x < N; x += 5) { const X = x + (k % 2) * 2, c = g.pick(['#4f6478', '#566c80', '#475a6e']); g.rect(X, y, 5, 5, c); g.rect(X, y, 5, 1, '#2f3c50'); g.rect(X, y + 1, 1, 3, '#6d8498'); } },
  leaf: (g) => { speckle(g, '#3f6e4c', ['#376245', '#4a7d52'], 300); for (let i = 0; i < 60; i++) { const x = g.r() * N, y = g.r() * N, c = g.pick(['#5c935a', '#6da862', '#2d5340']); g.rect(x, y, 2, 1, c); g.set(x + 1, y + 1, c); } },
  pale: (g) => { speckle(g, '#c9a14e', ['#b98d42', '#d8b45e'], 300); for (let i = 0; i < 60; i++) { const x = g.r() * N, y = g.r() * N, c = g.pick(['#e6c872', '#a5783a', '#efd98c']); g.rect(x, y, 2, 1, c); g.set(x + 1, y + 1, c); } },
  bark: (g) => { g.rect(0, 0, N, N, '#5b4438'); for (let i = 0; i < 70; i++) g.rect(g.r() * N, g.r() * N, 1, 3 + g.r() * 4, g.pick(['#6d5345', '#47342d', '#7c6252'])); },
  brass: (g) => { speckle(g, '#a87c3a', ['#b48642', '#9c7034', '#c0924a'], 200); for (let y = 0; y < N; y += 10) { g.rect(0, y, N, 1, '#d8ac58'); g.rect(0, y + 1, N, 1, '#7a5630'); } for (let i = 0; i < 16; i++) g.set(g.r() * N, g.r() * N, '#5d7a62'); },
  moss: (g) => { speckle(g, '#2f5f5c', ['#366a64', '#295551', '#3c756c'], 260); for (let i = 0; i < 30; i++) { const x = g.r() * N, y = g.r() * N; g.set(x, y, '#4f8f7e'); g.set(x, y + 1, '#4f8f7e'); g.set(x + 1, y, '#24494a'); } },
  teal: (g) => { speckle(g, '#24565a', ['#1f4b52', '#2c6466'], 300); for (let i = 0; i < 60; i++) { const x = g.r() * N, y = g.r() * N, c = g.pick(['#3a7f7a', '#4c9a8c', '#1a3f49']); g.rect(x, y, 2, 1, c); g.set(x + 1, y + 1, c); } },
  birch: (g) => { speckle(g, '#d6ccb8', ['#e2d9c6', '#c8bda9', '#cfc4b2'], 200); for (let i = 0; i < 26; i++) g.rect(g.r() * N, g.r() * N, 2 + g.r() * 4, 1, g.pick(['#8d8078', '#a4988c', '#75696a'])); },
  chalk: (g) => { speckle(g, '#b3adb4', ['#bdb7bd', '#a8a2ab', '#c6c1c5'], 200); for (let y = 0; y < N; y += 8) g.rect(0, y, N, 1, '#928c98'); },
  // worn pale rock, with no lines in it: large floors stay one surface
  worn: (g) => { speckle(g, '#7d7888', ['#827d8d', '#787383', '#7f7a89'], 420); for (let i = 0; i < 14; i++) g.set(g.r() * N, g.r() * N, g.pick(['#948f9d', '#6a6576'])); },
  // the last zone: old dark bricks, a yard of cinders, and heaps of slag
  brick: (g) => bricks(g, 10, 5, '#2c2430', ['#6e4040', '#784644', '#643a3e', '#5a3a44'], '#8c5650', '#4a2c34'),
  cinder: (g) => { speckle(g, '#4a4450', ['#524c58', '#423c48', '#5a5460', '#3c3642'], 380); for (let i = 0; i < 16; i++) { const x = g.r() * N, y = g.r() * N; g.rect(x, y, 2, 1, '#6e6872'); g.rect(x, y + 1, 2, 1, '#322c3a'); } for (let i = 0; i < 6; i++) g.set(g.r() * N, g.r() * N, '#9a5a44'); },
  slag: (g) => { speckle(g, '#4e4452', ['#584c5a', '#463c4a', '#625464'], 320); for (let i = 0; i < 22; i++) { const x = g.r() * N, y = g.r() * N, s = 1 + Math.floor(g.r() * 2); g.blob(x, y, s, '#3a303e'); g.rect(x - s, y - s, s + 1, 1, '#7a6c78'); } },
  iron: (g) => speckle(g, '#3c4250', ['#454c5c', '#333947', '#525a6c'], 160),
  cloth: (g) => { speckle(g, '#d8d2c6', ['#e2dccf', '#cec8bc'], 200); for (let y = 0; y < N; y += 4) for (let x = (y % 8) / 2; x < N; x += 4) g.set(x, y, '#c4beb2'); },
};
const cache = {};
// smooth noise from 0 to 1, about one hill per unit
export const drift = (x, z, k = 0) => { const i = Math.floor(x), j = Math.floor(z), e = (t) => t * t * (3 - 2 * t), u = e(x - i), v = e(z - j), m = (a, b, t) => a + (b - a) * t; return m(m(hash(i, j, k), hash(i + 1, j, k), u), m(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v); };
export const tex = (name) => (cache[name] ||= make(T[name], name.length * 31 + name.charCodeAt(0)));
