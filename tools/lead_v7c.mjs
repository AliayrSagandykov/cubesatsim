// lead check: real clicks through the dialogue, then is the work pose reached? usage: node tools/lead_v7c.mjs <html> <tag>
import { launch } from './lib/browser.mjs';
const [file, tag] = process.argv.slice(2);
const b = await launch(); const ctx = await b.newContext({ viewport: { width: 1470, height: 800 } }); const page = await ctx.newPage();
await page.goto('file://' + file + '?lang=ru&level=medium'); await page.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 }); await page.waitForTimeout(800);
await page.evaluate(() => window.__sim.startGuided(true)); await page.waitForTimeout(500);
for (const id of ['solder-header', 'solder-board3', 'battery-bms', 'case-jumpers']) {
  await page.evaluate((id) => window.__sim.goto(id), id); await page.waitForTimeout(1500);
  let n = 0;
  for (; n < 40; n++) { if (await page.evaluate(() => window.__sim.beat()) !== 'say') break; await page.mouse.click(900, 730); await page.waitForTimeout(350); }
  await page.waitForTimeout(3000);
  const st = await page.evaluate(() => ({ beat: window.__sim.beat(), cam: window.__sim.eng.cam && window.__sim.eng.camera ? window.__sim.eng.camera.position.toArray().map((v) => Math.round(v)) : null }));
  await page.evaluate(() => window.__sim.renderOnce()); await page.screenshot({ path: `prev/c_${tag}_${id}.jpg`, type: 'jpeg', quality: 72 });
  console.log(tag, id, 'clicks', n, JSON.stringify(st));
}
await b.close();
