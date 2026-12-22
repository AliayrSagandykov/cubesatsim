// Every key × kk/ru/en × easy/medium/hard, resolved exactly as the game resolves it, as one sorted JSON.
//   node tools/dump-strings.mjs                  → snap/strings.current.json
//   node tools/dump-strings.mjs --check          compares with snap/strings.baseline.json (also the voice script text)
//   node tools/dump-strings.mjs --baseline       records the baseline (after an intended text change)
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SITE, SNAP, DIST, parseArgs } from './lib/paths.mjs';
import { voiceScript } from './export-voice-script.mjs';

const args = parseArgs();
fs.mkdirSync(SNAP, { recursive: true });
const { STR, LANGS, LEVELS, tIn } = await import(pathToFileURL(path.join(SITE, 'js/i18n.js')).href);
const out = {};
const keys = Object.keys(STR).sort();
for (const k of keys) {
  if (k.includes('@')) {
    out[k] = STR[k];
    continue;
  }
  out[k] = {};
  for (const lg of LANGS) out[k][lg] = Object.fromEntries(LEVELS.map((lv) => [lv, tIn(k, lv, lg)]));
}
out['#voice-script'] = crypto.createHash('sha256').update(voiceScript()).digest('hex');
const shipped = path.join(DIST, 'CubeSat_coach_voice_script.csv');
if (fs.existsSync(shipped))
  out['#voice-script-file'] = crypto.createHash('sha256').update(fs.readFileSync(shipped)).digest('hex');
const json = JSON.stringify(out, null, 1) + '\n';
const base = path.join(SNAP, 'strings.baseline.json');
if (args.baseline) {
  fs.writeFileSync(base, json);
  console.log(`strings baseline: ${keys.length} keys`);
} else if (args.check) {
  if (!fs.existsSync(base)) {
    console.log('FAIL no snap/strings.baseline.json — run "npm run strings:dump -- --baseline" first');
    process.exit(1);
  }
  const b = JSON.parse(fs.readFileSync(base, 'utf8'));
  const diff = [...new Set([...Object.keys(b), ...Object.keys(out)])].filter(
    (k) => JSON.stringify(b[k]) !== JSON.stringify(out[k]),
  );
  console.log(
    diff.length
      ? `FAIL strings differ from the baseline: ${diff.length} key(s)`
      : `strings: ${keys.length} keys × ${LANGS.length} languages × ${LEVELS.length} levels identical to the baseline`,
  );
  for (const k of diff.slice(0, 25)) console.log(`  ${k}: ${!(k in b) ? 'new' : !(k in out) ? 'removed' : 'changed'}`);
  process.exit(diff.length ? 1 : 0);
} else {
  const f = path.join(SNAP, 'strings.current.json');
  fs.writeFileSync(f, json);
  console.log(`wrote ${f}: ${keys.length} keys`);
}
