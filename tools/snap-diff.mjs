// npm run snap:diff — compares snap/current with snap/baseline picture by picture.
// Fails when more than 0.1 % of the pixels differ by more than 8 per channel, or a picture is missing / extra.
// Differences are written to snap/diff/ (the old picture faded, changed pixels red).
//   --only=text   --a=baseline --b=current   --limit=0.1 (percent)
import fs from 'node:fs';
import path from 'node:path';
import { SNAP, parseArgs } from './lib/paths.mjs';
import { decode, encode, compare } from './lib/png.mjs';
const args = parseArgs();
const A = path.join(SNAP, args.a || 'baseline'),
  B = path.join(SNAP, args.b || 'current'),
  D = path.join(SNAP, 'diff');
const limit = Number(args.limit || 0.1) / 100;
if (!fs.existsSync(A) || !fs.existsSync(B)) {
  console.log(
    'FAIL nothing to compare — run "npm run snap" (and record a baseline once: node tools/snap.mjs --out=baseline)',
  );
  process.exit(1);
}
const ls = (d) => fs.readdirSync(d).filter((f) => f.endsWith('.png') && (!args.only || f.includes(args.only)));
const a = new Set(ls(A)),
  b = new Set(ls(B));
fs.rmSync(D, { recursive: true, force: true });
fs.mkdirSync(D, { recursive: true });
let failed = 0,
  same = 0,
  worst = 0;
const t0 = Date.now();
for (const f of [...new Set([...a, ...b])].sort()) {
  if (!a.has(f) || !b.has(f)) {
    failed++;
    console.log(`FAIL ${f}: only in the ${a.has(f) ? 'baseline' : 'new set'}`);
    continue;
  }
  const x = fs.readFileSync(path.join(A, f)),
    y = fs.readFileSync(path.join(B, f));
  if (x.equals(y)) {
    same++;
    continue;
  }
  const r = compare(decode(x), decode(y));
  worst = Math.max(worst, r.share);
  if (r.share > limit) {
    failed++;
    console.log(`FAIL ${f}: ${r.size ? 'different size' : (r.share * 100).toFixed(2) + ' % of the pixels differ'}`);
    if (r.diff) fs.writeFileSync(path.join(D, f), encode(r.diff));
  }
}
console.log(
  `snap:diff: ${a.size} pictures, ${same} byte-identical, ${failed} failed, largest accepted or failed difference ${(worst * 100).toFixed(3)} % (${Math.round((Date.now() - t0) / 1000)} s)`,
);
process.exit(failed ? 1 : 0);
