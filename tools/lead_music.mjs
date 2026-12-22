import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'] });
for (const url of ['http://localhost:8765/site/index.html?lang=ru', 'file:///home/claude/sim/dist/CubeSat_Assembly_Simulator.html?lang=ru']) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction('window.__sim && window.__sim.state', null, { timeout: 60000 });
  await p.click('#mSettings'); await p.waitForTimeout(300);
  await p.evaluate(() => { const a = window.__sim.eng.audio; a.__fx = 0; const ot = a.tone.bind(a); a.tone = (...x) => { a.__fx++; return ot(...x); }; });
  const t0 = await p.evaluate(() => { const a = window.__sim.eng.audio; return { ctx: a.ctx?.state, running: a.music?.running, k: a.music?.k, next: a.music?.nextChord, now: a.ctx?.currentTime }; });
  await p.waitForTimeout(19000);
  const t1 = await p.evaluate(() => { const a = window.__sim.eng.audio; return { ctx: a.ctx?.state, running: a.music?.running, k: a.music?.k, next: a.music?.nextChord, now: a.ctx?.currentTime, fxWhileIdle: a.__fx, nodes: a.music?.nodeCount }; });
  console.log(url.slice(0, 5), JSON.stringify(t0), '→', JSON.stringify(t1), 'errors', errs.length);
  await p.close();
}
await b.close();
