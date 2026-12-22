// Static precautions for Safari (site/ and the stand-alone file) and the duplicate-method guard. No browser needed.
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT } from './lib.mjs';
import { duplicateMethods } from '../tools/lib/static.mjs';
let bad = 0;
try {
  console.log(execFileSync('node', [path.join(ROOT, 'tools/safari-check.mjs')], { encoding: 'utf8' }).trim());
} catch (e) {
  bad++;
  console.log('FAIL', String(e.stdout || e.message).trim());
}
const dup = duplicateMethods();
for (const d of dup) {
  bad++;
  console.log('FAIL', d);
}
if (!dup.length) console.log('  ok no duplicate class methods in site/js');
console.log(`safari: ${bad ? 'FAILED' : 'PASSED'} in 0 s — ${bad} failure(s)`);
process.exit(bad ? 1 : 0);
