// npm test — every area, two at a time, with a summary table. Logs: tests/logs/<area>.log
//   node tests/run.mjs                      all areas against the stand-alone file
//   node tests/run.mjs --only=cube,camera   some areas        --site  against site/ on the local server      --jobs=2
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT, parseArgs } from '../tools/lib/paths.mjs';
import { ensureServer } from '../tools/lib/server.mjs';

// longest first, so the two lanes finish together
export const AREAS = [
  'skip',
  'matrix',
  'actions',
  'quiz',
  'layers',
  'hints',
  'keys',
  'lines',
  'camera',
  'pointer',
  'chapter1',
  'audio',
  'walk',
  'cube',
  'handbook',
  'inspect',
  'levels',
  'saves',
  'shell',
  'mobile',
  'guidance',
  'voice',
  'sandbox',
  'screens',
  'checks',
  'coach',
  'safari',
];
const args = parseArgs();
const jobs = Number(args.jobs || 2);
const list = args.only ? String(args.only).split(',') : AREAS;
const unknown = list.filter((a) => !AREAS.includes(a));
if (unknown.length) {
  console.error('unknown area: ' + unknown.join(', ') + '\nareas: ' + AREAS.join(', '));
  process.exit(2);
}
const pass = process.argv.slice(2).filter((a) => !/^--(only|jobs)/.test(a));
const LOGS = path.join(ROOT, 'tests', 'logs');
fs.mkdirSync(LOGS, { recursive: true });
await ensureServer();
const t0 = Date.now();
const rows = [];
const queue = AREAS.filter((a) => list.includes(a));
const one = (name) =>
  new Promise((ok) => {
    const t = Date.now();
    const file = path.join(LOGS, name + '.log');
    const out = fs.createWriteStream(file);
    const p = spawn(process.execPath, [path.join(ROOT, 'tests', name + '.mjs'), ...pass], { cwd: ROOT });
    p.stdout.pipe(out, { end: false });
    p.stderr.pipe(out, { end: false });
    p.on('close', (code) => {
      out.end(() => {
        const fails = fs
          .readFileSync(file, 'utf8')
          .split('\n')
          .filter((l) => l.startsWith('FAIL'));
        const row = { name, ok: code === 0, s: Math.round((Date.now() - t) / 1000), fails };
        rows.push(row);
        console.log(
          `${row.ok ? 'ok  ' : 'FAIL'} ${name.padEnd(10)} ${String(row.s).padStart(4)} s${row.ok ? '' : '  ' + (fails[0] || 'exit code ' + code).slice(0, 200)}`,
        );
        ok();
      });
    });
  });
await Promise.all(
  Array.from({ length: jobs }, async () => {
    while (queue.length) await one(queue.shift());
  }),
);
const bad = rows.filter((r) => !r.ok);
const sum = rows.reduce((n, r) => n + r.s, 0);
console.log(
  `\n${bad.length ? 'TESTS FAILED' : 'ALL TESTS PASSED'} — ${rows.length} areas in ${Math.round((Date.now() - t0) / 1000)} s (${sum} s of work, ${jobs} at a time)`,
);
for (const r of bad) for (const f of r.fails.slice(0, 10)) console.log(` - ${r.name}: ${f.slice(5, 300)}`);
process.exit(bad.length ? 1 : 0);
