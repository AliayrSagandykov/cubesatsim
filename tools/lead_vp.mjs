import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const vps = [[1180,640],[1366,700],[1024,768]]; const steps = ['solder-board3','battery-bms'];
let i = 0;
for (const [w,h] of vps) for (const st of steps) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(`http://localhost:8765/site/index.html?lang=ru&step=${st}`); await p.waitForFunction('window.__sim && window.__sim.state', null, { timeout: 60000 });
  await p.evaluate(() => window.__sim.flushCoach && window.__sim.flushCoach()); await p.waitForTimeout(1800);
  await p.screenshot({ path: `prev/vp_${i++}.jpg`, type: 'jpeg', quality: 78 }); await p.close();
}
await b.close();
