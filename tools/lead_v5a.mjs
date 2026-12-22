import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const errs = []; const url = 'file:///home/claude/sim/dist/CubeSat_Assembly_Simulator.html?lang=ru';
let n = 0;
for (const [w, h] of [[1470, 800], [1728, 1000], [1280, 680]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction('window.__sim && window.__sim.state', null, { timeout: 60000 });
  await p.waitForTimeout(1500); await p.screenshot({ path: `prev/v5_${n}_menu.jpg`, type: 'jpeg', quality: 78 });
  await p.click('#mNew').catch(()=>{}); await p.waitForTimeout(700);
  const lv = p.locator('.lvcard'); if (await lv.count()) { await lv.nth(1).click(); }
  await p.waitForTimeout(3500); await p.screenshot({ path: `prev/v5_${n}_s1.jpg`, type: 'jpeg', quality: 78 });
  for (let k = 0; k < 3; k++) { await p.mouse.click(w * 0.5, h * 0.4); await p.waitForTimeout(1600); }
  await p.screenshot({ path: `prev/v5_${n}_s2.jpg`, type: 'jpeg', quality: 78 });
  for (let k = 0; k < 6; k++) { await p.mouse.click(w * 0.5, h * 0.4); await p.waitForTimeout(1500); }
  await p.screenshot({ path: `prev/v5_${n}_s3.jpg`, type: 'jpeg', quality: 78 });
  console.log(w, h, JSON.stringify(await p.evaluate(() => ({ step: window.__sim.state.step ?? window.__sim.state.stepId, beat: window.__sim.beat(), free: window.__sim.freeRect() }))));
  await p.close(); n++;
}
console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
