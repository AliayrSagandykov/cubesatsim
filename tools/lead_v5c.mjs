import { launch, open, render, STANDALONE } from './v5lib.mjs';
const b = await launch();
const out = []; let N = 0;
for (const [W,H] of [[1470,800]]) {
  const { page, errors } = await open(b, STANDALONE, { width: W, height: H }, '&lang=ru&level=medium');
  await page.evaluate(() => window.__sim.startGuided(true));
  for (const id of (process.env.STEPS ? process.env.STEPS.split(',') : await page.evaluate(() => window.__sim.steps.map(s => s.id)))) {
    await page.evaluate((id) => window.__sim.goto(id), id);
    // advance through say beats until a do beat
    for (let k = 0; k < 30; k++) {
      const beat = await page.evaluate(() => window.__sim.beat());
      if (beat === 'do') break;
      await page.evaluate(() => window.__sim.advance && window.__sim.advance());
      await page.waitForTimeout(250);
    }
    // complete actions until we reach a solder-type action (max 12), screenshot each distinct action kind
    const seen = new Set();
    for (let k = 0; k < 12; k++) {
      const info = await page.evaluate(() => { const S = window.__sim; const a = S.action(); return { step: S.state.stepId, beat: S.beat(), act: a && a.d ? a.d.type + '-' + a.d.id : null }; });
      if (info.step !== id) break;
      const key = info.act + '';
      if (info.beat === 'do' && !seen.has(key)) {
        seen.add(key); await page.waitForTimeout(1400); await render(page);
        const f = `prev/all/${String(N++).padStart(3,"0")}_${id}_${key}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 72 }); out.push(f);
      }
      if (info.beat === 'do') await page.evaluate(() => window.__sim.completeAction());
      else await page.evaluate(() => window.__sim.advance && window.__sim.advance());
      await page.waitForTimeout(300);
    }
  }
  console.log(W, H, 'errors', errors.length, errors.slice(0,2));
  await page.close();
}
console.log(out.join('\n')); await b.close();
