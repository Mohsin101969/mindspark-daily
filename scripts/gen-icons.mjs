import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(size, pixel) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  let off = 0;
  for (let y = 0; y < size; y++) {
    raw[off++] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel((x + 0.5) / size, (y + 0.5) / size);
      raw[off++] = r;
      raw[off++] = g;
      raw[off++] = b;
      raw[off++] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const top = hex('#6366F1');
const bottom = hex('#4338CA');
const R = 0.22;

function pixel(u, v) {
  const qx = Math.abs(u - 0.5) - (0.5 - R);
  const qy = Math.abs(v - 0.5) - (0.5 - R);
  const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - R;
  const bgA = Math.min(1, Math.max(0, -d / 0.012 + 0.5));
  const t = Math.min(1, Math.max(0, v));
  let r = top[0] + (bottom[0] - top[0]) * t;
  let g = top[1] + (bottom[1] - top[1]) * t;
  let b = top[2] + (bottom[2] - top[2]) * t;
  const s = Math.pow(Math.abs(u - 0.5), 0.55) + Math.pow(Math.abs(v - 0.5), 0.55);
  const sA = Math.min(1, Math.max(0, (0.42 - s) / 0.03));
  r += (255 - r) * sA;
  g += (255 - g) * sA;
  b += (255 - b) * sA;
  return [Math.round(r), Math.round(g), Math.round(b), Math.round(bgA * 255)];
}

const dir = 'public/icons';
fs.mkdirSync(dir, { recursive: true });
for (const size of [192, 512]) {
  fs.writeFileSync(path.join(dir, `icon-${size}.png`), encodePNG(size, pixel));
}
console.log('icons written');
