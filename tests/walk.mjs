// Full walk of every step in every language: steps complete, no missing keys, no console errors, no external requests.
import { area, args, LANGS, log, fail, open, st, shot } from './lib.mjs';

async function walk(lang) {
  const { ctx, page, errors, external } = await open(lang);
  const steps = await page.evaluate('window.__sim.steps');
  await page.evaluate(() => window.__sim.goto(0));
  for (let i = 0; i < steps.length; i++) {
    const s = await st(page);
    if (s.stepId !== steps[i].id) {
      fail(`[${lang}] expected step ${steps[i].id}, at ${s.stepId}`);
      break;
    }
    if (!args.quick) await shot(page, `${lang}_${String(i).padStart(2, '0')}_${steps[i].id}`);
    const ok = await page.evaluate(() => {
      const S = window.__sim;
      let g = 0;
      while (!S.state.stepDone && g++ < 30) S.completeAction();
      return S.state.stepDone;
    });
    if (!ok) fail(`[${lang}] step ${steps[i].id} could not be completed`);
    if (i === steps.length - 1) {
      if (!args.quick) await shot(page, `${lang}_${String(i).padStart(2, '0')}_${steps[i].id}_done`);
      break;
    }
    await page.evaluate(() => window.__sim.next());
  }
  const missing = await page.evaluate('window.__sim.missingKeys()');
  if (missing.length) fail(`[${lang}] missing i18n keys: ${missing.join(', ')}`);
  if (errors.length) fail(`[${lang}] console errors: ${[...new Set(errors)].slice(0, 8).join(' | ')}`);
  if (external.length) fail(`[${lang}] external requests: ${external.slice(0, 5).join(', ')}`);
  // language strings present in the DOM (spot check)
  const title = await page.evaluate(() => document.querySelector('#titleCard .tc-t').textContent);
  log(`walk ${lang}: ${steps.length} steps ok, last title "${title}"`);
  await ctx.close();
}

await area('walk', async () => {
  for (const l of LANGS) await walk(l);
});
