import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const errs = [];
async function run(w, h, name, mobile) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: !!mobile, isMobile: !!mobile });
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  await p.goto('http://localhost:8765/site/index.html?lang=ru&step=solder-board3'); await p.waitForFunction('window.__sim && window.__sim.state', null, { timeout: 60000 });
  await p.waitForTimeout(2500); await p.screenshot({ path: `prev/l4_${name}_a.jpg`, type: 'jpeg', quality: 80 });
  await p.evaluate(() => { const s = window.__sim; for (let i = 0; i < 6 && s.beat && s.beat() === 'say'; i++) s.advance(); }); await p.waitForTimeout(1800);
  await p.screenshot({ path: `prev/l4_${name}_b.jpg`, type: 'jpeg', quality: 80 });
  await p.evaluate(() => window.__sim.eng.ui.toast('Шаг выполнен', 'good')); await p.waitForTimeout(400);
  await p.screenshot({ path: `prev/l4_${name}_c.jpg`, type: 'jpeg', quality: 80 });
  console.log(name, JSON.stringify(await p.evaluate(() => ({ beat: window.__sim.beat && window.__sim.beat(), probs: (window.__sim.layoutReport && window.__sim.layoutReport().problems || []).length }))));
  await p.close();
}
await run(1180, 640, 'lap'); await run(390, 844, 'ph', true);
console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
