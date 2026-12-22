// npm run check — the quick answer to "did I break something?" (under 90 s). Run it after every change.
//   syntax of every module · duplicate methods · translation keys · strings against the baseline · Safari precautions ·
//   builds the stand-alone · opens site/ and the stand-alone and visits every step and every action's first frame.
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, SERVER, STANDALONE } from './lib/paths.mjs';
import { syntaxProblems, duplicateMethods, projectModules } from './lib/static.mjs';
import { ensureServer } from './lib/server.mjs';
import { launch, lowRes, open } from './lib/browser.mjs';

const t0 = Date.now();
let failed = 0;
const report = (name, problems, note = '') => {
  const s = ((Date.now() - t0) / 1000).toFixed(1).padStart(5);
  if (problems.length) {
    failed++;
    console.log(`FAIL ${s} s  ${name}`);
    for (const p of problems.slice(0, 15)) console.log('       ' + p);
  } else console.log(`ok   ${s} s  ${name}${note ? ' — ' + note : ''}`);
};
const tool = (file, ...a) => {
  try {
    return {
      out: execFileSync(process.execPath, [path.join(ROOT, 'tools', file), ...a], {
        encoding: 'utf8',
        stdio: 'pipe',
      }).trim(),
      bad: [],
    };
  } catch (e) {
    const out = (String(e.stdout) + String(e.stderr)).trim();
    return { out, bad: out.split('\n') };
  }
};

const syn = syntaxProblems();
report('syntax', syn, projectModules().length + ' files');
if (syn.length) process.exit(1); // nothing below can work
report('duplicate methods', duplicateMethods());
const keys = tool('keys-audit.mjs', '--check');
report('translation keys', keys.bad, keys.out.split('\n').pop());
const str = tool('dump-strings.mjs', '--check');
report('strings', str.bad, str.out);
const bld = tool('build-standalone.mjs');
report('stand-alone build', bld.bad, bld.out.split(' ').slice(-2).join(' '));
const saf = tool('safari-check.mjs');
report('Safari precautions', saf.bad, 'clean');

await ensureServer();
const b = lowRes(await launch());
async function visit(name, url) {
  const { ctx, page, errors } = await open(b, url, { width: 1280, height: 800 }, '&lang=ru&level=medium');
  const r = await page.evaluate(() => {
    const S = window.__sim;
    const bad = [];
    let steps = 0,
      frames = 0;
    S.startGuided(true);
    for (const { id } of S.steps) {
      S.goto(id);
      if (S.state.stepId !== id) continue;
      steps++;
      S.renderOnce();
      for (let k = 0; k < 24 && !S.state.stepDone; k++) {
        for (let g = 0; g < 30 && S.beat() === 'say'; g++) S.advance();
        S.renderOnce();
        frames++;
        S.completeAction();
      }
      if (!S.state.stepDone) bad.push('step not completed: ' + id);
    }
    return { steps, frames, bad: [...bad, ...S.missingKeys().map((k) => 'missing key: ' + k)] };
  });
  report(name, [...r.bad, ...new Set(errors)], `${r.steps} steps, ${r.frames} actions, no console errors`);
  await ctx.close();
}
await Promise.all([visit('site/', SERVER), visit('stand-alone', STANDALONE)]);
await b.close();
console.log(`\n${failed ? 'CHECK FAILED' : 'CHECK PASSED'} in ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(failed ? 1 : 0);
