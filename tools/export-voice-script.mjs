// Exports every coach / question line the voice can speak to dist/voice-script.csv (key, level, lang, text),
// so a voice actor can record clips. Lines with "|" are split into parts key#0, key#1 … as the coach speaks them.
// Record a clip as audio/<file>, then list it in site/audio/manifest.json as "key|lang|level": "file" (or "key|lang").
//   node tools/export-voice-script.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { STR, LANGS } = await import(pathToFileURL(path.join(ROOT, 'site/js/i18n.js')).href);
const SPOKEN =
  /^(coach\.|qz\.|pred\.|fq\.|ff\.sym\.|ff\.wrong|tr\.why|tr\.easy\.why|tr\.done|ts\.hint|tp\.say|tp\.order|tb\.why|tb\.pick|sm\.(fail|allok|fix)|fl\.(launch|landed)|m\.|sbx\.(intro|pick|diag|final|ask)|ui\.next\.|tool\.need)/;
const LEVELS = ['easy', 'medium', 'hard'];
const rows = [['key', 'level', 'lang', 'text']];
const base = Object.keys(STR)
  .filter((k) => !k.includes('@') && SPOKEN.test(k))
  .sort();
const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
for (const k of base)
  for (const lv of LEVELS) {
    const src = STR[k + '@' + lv] ? k + '@' + lv : k;
    if (lv !== 'medium' && src === k && !LEVELS.some((l) => STR[k + '@' + l])) continue; // same text on every level: one row (medium)
    LANGS.forEach((lg, i) => {
      const parts = STR[src][i].split('|');
      parts.forEach((p, j) => rows.push([parts.length > 1 ? `${k}#${j}` : k, lv, lg, p]));
    });
  }
export const voiceScript = () => '\ufeff' + rows.map((r) => r.map(q).join(',')).join('\n') + '\n';
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
  const out = path.join(ROOT, 'dist/voice-script.csv');
  fs.writeFileSync(out, voiceScript());
  console.log('wrote', out, rows.length - 1, 'lines');
}
