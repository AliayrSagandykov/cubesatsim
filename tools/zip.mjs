// npm run zip — packs the project for handing over → dist/CubeSat_Simulator_<version>.zip
// Left out: node_modules, screenshots, snapshot pictures, test logs and older archives. Writes the ZIP itself, no `zip` program needed.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { ROOT, DIST } from './lib/paths.mjs';
const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const v = 'v' + version.split('.')[0];
const SKIP = [
  /^node_modules\//,
  /^shots\//,
  /^prev\//,
  /^tmp\//,
  /^snap\/.*\.png$/,
  /^tests\/logs\//,
  /^dist\/.*\.zip$/,
  /(^|\/)\./,
  /__pycache__/,
];
const files = [];
const walk = (d) => {
  for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
    const rel = d + e.name + (e.isDirectory() ? '/' : '');
    if (SKIP.some((r) => r.test(rel))) continue;
    if (e.isDirectory()) walk(rel);
    else if (e.isFile()) files.push(rel);
  }
};
walk('');
const top = `CubeSat_Simulator_${v}/`;
const parts = [],
  central = [];
let off = 0;
const now = new Date();
const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1),
  date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
for (const f of files.sort()) {
  const data = fs.readFileSync(path.join(ROOT, f)),
    z = zlib.deflateRawSync(data, { level: 9 });
  const store = z.length >= data.length,
    body = store ? data : z;
  const name = Buffer.from(top + f, 'utf8');
  const h = Buffer.alloc(26);
  h.writeUInt16LE(20, 0);
  h.writeUInt16LE(0x800, 2);
  h.writeUInt16LE(store ? 0 : 8, 4);
  h.writeUInt16LE(time, 6);
  h.writeUInt16LE(date, 8);
  h.writeUInt32LE(zlib.crc32(data), 10);
  h.writeUInt32LE(body.length, 14);
  h.writeUInt32LE(data.length, 18);
  h.writeUInt16LE(name.length, 22);
  parts.push(Buffer.from('PK\x03\x04', 'latin1'), h, name, body);
  const t = Buffer.alloc(14);
  t.writeUInt32LE(0o100644 * 65536, 6);
  t.writeUInt32LE(off, 10);
  central.push(Buffer.from('PK\x01\x02', 'latin1'), Buffer.from([20, 3]), h, t, name);
  off += 30 + name.length + body.length;
}
const cd = Buffer.concat(central),
  end = Buffer.alloc(22);
end.write('PK\x05\x06', 0, 'latin1');
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(cd.length, 12);
end.writeUInt32LE(off, 16);
fs.mkdirSync(DIST, { recursive: true });
const out = path.join(DIST, `CubeSat_Simulator_${v}.zip`);
fs.writeFileSync(out, Buffer.concat([...parts, cd, end]));
console.log(`wrote ${out}: ${files.length} files, ${(fs.statSync(out).size / 1048576).toFixed(1)} MB`);
