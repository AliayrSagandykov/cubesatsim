import { launch, open, render, STANDALONE, SERVER } from './v5lib.mjs';
import { SHOTS } from './lib/paths.mjs';
const base = process.argv[2] === 'file' ? STANDALONE : SERVER;
const b = await launch();
const OUT = SHOTS + '/v5_coach/live/';
for (const vp of [
  { width: 1280, height: 720 },
  { width: 1728, height: 1000 },
  { width: 390, height: 844 },
]) {
  const { ctx, page, errors } = await open(b, base, vp, '&lang=ru&level=medium');
  await page.evaluate(() => {
    window.__sim.startGuided(true);
    window.__sim.goto('solder-header');
  });
  await page.waitForTimeout(400);
  await render(page);
  await page.screenshot({ path: `${OUT}${vp.width}x${vp.height}_say.png` });
  let beat = await page.evaluate(() => window.__sim.advance());
  let g = 0;
  await render(page);
  await page.screenshot({ path: `${OUT}${vp.width}x${vp.height}_${beat}.png` });
  while (beat !== 'ask' && g++ < 12) {
    await page.evaluate(() => window.__sim.completeAction());
    await page.waitForTimeout(200);
    beat = await page.evaluate(() => window.__sim.advance());
  }
  await render(page);
  await page.screenshot({ path: `${OUT}${vp.width}x${vp.height}_ask_${beat}.png` });
  console.log(vp.width, vp.height, 'final beat', beat, errors.slice(0, 3));
  await ctx.close();
}
await b.close();
