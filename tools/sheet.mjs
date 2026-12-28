// Look at the pixel art without opening the game:
//   node tools/sheet.mjs art/warden.js warden out.png [scale]      (module, exported sheet, picture)
// Rows are the animations in the order they are written, each direction on its own row. The green line is the ground.
import { deflateSync } from 'node:zlib'; import { writeFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const [mod, name, out, sc = '4'] = process.argv.slice(2), S = (await import(pathToFileURL(resolve(mod))))[name], k = +sc, W = S.tw * k, H = S.th * k, raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = Math.floor(x / k), Y = Math.floor(y / k), i = (Y * S.tw + X) * 4, o = y * (W * 3 + 1) + 1 + x * 3, chk = (Math.floor(X / S.w) + Math.floor(Y / S.h)) % 2; let c = S.c[i + 3] ? [S.c[i], S.c[i + 1], S.c[i + 2]] : Y % S.h === S.h - S.foot ? [60, 130, 80] : chk ? [74, 84, 92] : [84, 94, 102]; raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2]; }
const crcT = Array.from({ length: 256 }, (_, n) => { for (let j = 0; j < 8; j++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = (b) => { let c = ~0; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); }, hd = Buffer.alloc(13); hd.writeUInt32BE(W); hd.writeUInt32BE(H, 4); hd[8] = 8; hd[9] = 2;
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); console.log(`${out}: ${W}x${H}, ${S.cols} columns of ${S.w}x${S.h}`);
for (const [n, a] of Object.entries(S.anims)) console.log(' ', n, a.n, 'frames', JSON.stringify(a.row));
