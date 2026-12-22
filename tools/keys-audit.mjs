// Lists translation keys the code needs but strings/ lacks (static t('…') literals + data-driven keys).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { listFiles } from './lib/paths.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site', 'js');
const { STR } = await import(path.join(root, 'i18n.js'));
const { STEPS, CHAPTERS, FAULT_ROUND, SANDBOX } = await import(path.join(root, 'data/index.js'));
const { IDEAS, PREDICT, FLIGHT_QS } = await import(path.join(root, 'quiz.js'));
const need = new Set();
for (const f of listFiles(root, ['.js'])) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\b(?:t|sayK|askK|has|hasKey)\(\s*'([a-zA-Z0-9_.\-]+)'/g))
    if (!m[1].endsWith('.')) need.add(m[1]);
}
// v5: safety rules (every level variant that exists falls back to the base), handbook cards, view cube
const { SAFETY_ALL } = await import(path.join(root, 'safety_art.js'));
for (const k of SAFETY_ALL) {
  need.add(`sf.${k}.t`);
  need.add(`sf.${k}`);
}
const HB = await import(path.join(root, 'handbook.js'));
for (const k of HB.HB_TOOLS) {
  need.add('tool.' + k);
  for (const f of ['what', 'for', 'use']) need.add(`hb.tool.${k}.${f}`);
}
for (const k of ['iron', 'solder', 'flux', 'cutters']) need.add(`hb.tool.${k}.safe`);
for (const k of HB.HB_PARTS) {
  need.add(`hb.part.${k}.n`);
  need.add(`hb.part.${k}.what`);
}
for (const k of HB.HB_TERMS) {
  need.add(`hb.term.${k}.n`);
  need.add(`hb.term.${k}.what`);
}
for (const k of ['top', 'bottom', 'front', 'back', 'left', 'right', 'home', 'label']) need.add('vc.' + k);
for (const s of STEPS) {
  need.add(`s.${s.id}.t`);
  need.add(`s.${s.id}.x`);
  need.add(`coach.step.${s.id}`);
  for (const a of s.actions) {
    need.add(`p.${s.id}.${a.id}`);
    if (a.q) {
      need.add('coach.q.' + a.q);
      need.add('coach.r.' + a.q);
    }
    for (const it of a.items || [])
      if (it.q) {
        need.add('coach.q.' + it.q);
        need.add('coach.r.' + it.q);
        need.add('coach.good.' + it.q);
      }
    if (a.say) for (const b of a.blocks || []) need.add(a.say + b);
    if (a.type === 'predict') {
      need.add(a.q);
    }
  }
}
for (const c of CHAPTERS) need.add('ch.' + c.id);
for (const [id, I] of Object.entries(IDEAS)) {
  for (let q = 1; q <= I.qs; q++) for (const suf of ['', '.a0', '.a1', '.a2']) need.add(`qz.${id}.q${q}${suf}`);
  need.add(`qz.${id}.why`);
  need.add(`qz.${id}.know`);
  if (I.easy && I.easyQs) {
    for (let q = 1; q <= I.easyQs; q++) for (const suf of ['', '.a0', '.a1']) need.add(`qz.${id}.e${q}${suf}`);
  } else if (I.easy) for (const suf of ['', '.a0', '.a1']) need.add(`qz.${id}.e${suf}`);
}
for (const [k, P] of Object.entries(PREDICT)) {
  need.add(k);
  P.answers.forEach((a) => need.add(a));
  need.add(P.why);
}
for (const k of FLIGHT_QS) for (const suf of ['', '.a0', '.a1', '.a2', '.why']) need.add(k + suf);
for (const f of FAULT_ROUND) {
  need.add('ff.sym.' + f);
  need.add('ff.n.' + f);
  need.add('coach.diag.' + f);
}
for (const x of SANDBOX) if (x.why) need.add(x.why);
for (const k of ['bh', 'sht', 'gy', 'hmc', 'bmp', 'gps']) {
  need.add('ts.hint.' + k);
  need.add('n.' + k);
}
for (const k of ['sensors', 'gps', 'esp', 'lora', 'sd', 'ground']) need.add('tr.n.' + k);
for (const k of ['I2C', 'UART', 'SPI']) need.add('tr.why.' + k);
for (const k of ['b2', 'b3', 'x']) need.add('tb.chip.' + k);
for (const k of ['10', '7']) need.add('tb.slot.' + k);
for (const k of ['cells', 'dcdc', 'reg']) {
  need.add('tp.p.' + k);
  need.add('tp.easy.' + k);
  need.add('tp.say.' + k);
}
for (const k of ['sd', 'lora', 'bmp', 'sht', 'bh', 'hmc', 'gy', 'gps']) need.add('sm.n.' + k);
for (const k of ['structure', 'power', 'brain', 'radio', 'sensors']) {
  need.add('blk.' + k);
  need.add('blk.' + k + '.s');
}
for (const lv of ['easy', 'medium', 'hard']) for (const suf of ['', '.g', '.d']) need.add('lvl.' + lv + suf);
// v7: the language row, the key table and every line a hint plan can ask for
for (const l of ['kk', 'ru', 'en']) need.add('ui.lang.' + l);
for (const k of ['esc', 'go', 'num', 'hint', 'help', 'card', 'step', 'flip']) need.add('ui.keys.' + k);
for (const id of [...Object.keys(IDEAS), 'flight', 'predict']) need.add('hint.idea.' + id);
for (const f of listFiles(path.join(root, 'actions'), ['.js'])) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\bk: '([a-z]+\.[a-d0-9])'/g)) need.add('hint.' + m[1]);
  for (const m of src.matchAll(/\{\s*key: '([a-z]+)'/g))
    for (const n of m[1] === 'skipping' ? [''] : ['.1', '.2']) need.add('hint.' + m[1] + n);
}
for (const k of ['tap', 'plug', 'tug', 'align', 'find', 'twist', 'tin'])
  for (const n of ['1', '2', 'a', 'b']) need.add(`hint.${k}.${n}`);
const miss = [...need].filter((k) => !(k in STR)).sort();
const bad = Object.entries(STR)
  .filter(([k, v]) => !Array.isArray(v) || v.length !== 3 || v.some((x) => typeof x !== 'string' || !x))
  .map(([k]) => k);
// names the scanner takes for keys although they are not shown anywhere: URL parameters, CSS classes, prediction ids
const KNOWN = new Set([
  'coach.q.pred.dcdc',
  'coach.q.pred.vin',
  'coach.r.pred.dcdc',
  'coach.r.pred.vin',
  'debug',
  'iron',
  'listen',
  'panels',
  'test',
  'wiring',
]);
if (process.argv.includes('--check')) {
  // a key in two files: the later file would win silently
  const home = new Map();
  for (const f of listFiles(path.join(root, 'strings'), ['.js']))
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/^  (?:'([^']+)'|"([^"]+)"):/gm)) {
      const k = m[1] || m[2];
      if (home.has(k)) bad.push(`${k} — defined in ${home.get(k)} and ${path.basename(f)}`);
      home.set(k, path.basename(f));
    }
  const real = miss.filter((k) => !KNOWN.has(k));
  for (const k of real) console.log('missing key: ' + k);
  for (const k of bad) console.log('incomplete key (needs kk, ru, en): ' + k);
  if (!real.length && !bad.length) console.log(`${need.size - miss.length} needed keys present`);
  process.exit(real.length || bad.length ? 1 : 0);
}
console.log(JSON.stringify({ missing: miss, bad }, null, 1));
