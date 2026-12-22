// lead check: deterministic first frame of every action; usage: node tools/lead_v6det.mjs <html file> <out dir>
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const [file, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--no-first-run', '--disable-background-networking', '--disable-component-update', '--disable-sync'] });
const errors = []; let N = 0;
for (const [W, H] of [[1470, 800], [390, 844]]) {
  const mob = W < 700; const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: mob, isMobile: mob });
  const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + file + '?test=1&lang=ru&level=medium'); await page.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  await page.evaluate(() => window.__sim.startGuided(true));
  const steps = await page.evaluate(() => window.__sim.steps.map((s) => s.id));
  const settle = () => page.evaluate(() => { const S = window.__sim; document.querySelectorAll('#titleCard,#toast').forEach((e) => { e.style.visibility = 'hidden'; }); S.flushCoach && S.flushCoach(); S.stage.finishAll(); S.relayout(); S.stage.finishAll(); S.renderOnce(); });
  for (const id of steps) {
    await page.evaluate((id) => window.__sim.goto(id), id); await settle();
    await page.screenshot({ path: `${out}/${W}_${String(N++).padStart(3, '0')}_${id}_first.png` });
    for (let k = 0; k < 30; k++) { if (await page.evaluate(() => window.__sim.beat()) === 'do') break; await page.evaluate(() => { window.__sim.flushCoach && window.__sim.flushCoach(); window.__sim.advance(); }); }
    const seen = new Set();
    for (let k = 0; k < 12; k++) {
      const info = await page.evaluate(() => { const S = window.__sim; const a = S.action(); return { step: S.state.stepId, beat: S.beat(), act: a && a.d ? a.d.type + '-' + a.d.id : null }; });
      if (info.step !== id) break;
      if (info.beat === 'do' && info.act && !seen.has(info.act)) { seen.add(info.act); await settle(); await page.screenshot({ path: `${out}/${W}_${String(N++).padStart(3, '0')}_${id}_${info.act}.png` }); }
      await page.evaluate(() => { const S = window.__sim; if (S.beat() === 'do') S.completeAction(); else { S.flushCoach && S.flushCoach(); S.advance(); } });
    }
  }
  await ctx.close();
}
console.log('frames', N, 'errors', errors.length, errors.slice(0, 3)); await b.close();
