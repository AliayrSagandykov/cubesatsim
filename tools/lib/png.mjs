// Minimal PNG reader / writer (8-bit RGB / RGBA, not interlaced — what Chrome screenshots are). No dependencies.
import zlib from 'node:zlib';

export function decode(buf) {
  let p = 8,
    w = 0,
    h = 0,
    ch = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p),
      type = buf.toString('latin1', p + 4, p + 8),
      d = p + 8;
    if (type === 'IHDR') {
      w = buf.readUInt32BE(d);
      h = buf.readUInt32BE(d + 4);
      ch = { 2: 3, 6: 4 }[buf[d + 9]];
      if (buf[d + 8] !== 8 || !ch || buf[d + 12]) throw new Error('unsupported PNG');
    } else if (type === 'IDAT') idat.push(buf.subarray(d, d + len));
    else if (type === 'IEND') break;
    p = d + len + 4;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const st = w * ch;
  const px = Buffer.allocUnsafe(st * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (st + 1)],
      s = y * (st + 1) + 1,
      o = y * st,
      up = o - st;
    for (let x = 0; x < st; x++) {
      const a = x >= ch ? px[o + x - ch] : 0,
        b = y ? px[up + x] : 0;
      let v = raw[s + x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const c = y && x >= ch ? px[up + x - ch] : 0;
        const q = a + b - c,
          pa = Math.abs(q - a),
          pb = Math.abs(q - b),
          pc = Math.abs(q - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      px[o + x] = v;
    }
  }
  return { w, h, ch, px };
}
const CRC = Int32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
const chunk = (type, data) => {
  const b = Buffer.alloc(12 + data.length);
  b.writeUInt32BE(data.length, 0);
  b.write(type, 4, 'latin1');
  data.copy(b, 8);
  let c = -1;
  for (let i = 4; i < 8 + data.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
  b.writeInt32BE(~c, 8 + data.length);
  return b;
};
export function encode({ w, h, px }) {
  // px: RGB
  const st = w * 3;
  const raw = Buffer.alloc((st + 1) * h);
  for (let y = 0; y < h; y++) px.copy(raw, y * (st + 1) + 1, y * st, (y + 1) * st);
  const hd = Buffer.alloc(13);
  hd.writeUInt32BE(w, 0);
  hd.writeUInt32BE(h, 4);
  hd[8] = 8;
  hd[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', hd),
    chunk('IDAT', zlib.deflateSync(raw, { level: 6 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
// share of pixels where any channel differs by more than `tol`; diff image: the old picture faded, differences in red
export function compare(A, B, tol = 8) {
  if (A.w !== B.w || A.h !== B.h) return { share: 1, size: true };
  const n = A.w * A.h;
  let bad = 0;
  const px = Buffer.allocUnsafe(n * 3);
  for (let i = 0; i < n; i++) {
    const a = i * A.ch,
      b = i * B.ch,
      o = i * 3;
    const d =
      Math.abs(A.px[a] - B.px[b]) > tol ||
      Math.abs(A.px[a + 1] - B.px[b + 1]) > tol ||
      Math.abs(A.px[a + 2] - B.px[b + 2]) > tol;
    if (d) {
      bad++;
      px[o] = 255;
      px[o + 1] = 0;
      px[o + 2] = 40;
    } else {
      px[o] = 170 + A.px[a] / 3;
      px[o + 1] = 170 + A.px[a + 1] / 3;
      px[o + 2] = 170 + A.px[a + 2] / 3;
    }
  }
  return { share: bad / n, bad, diff: { w: A.w, h: A.h, px } };
}
