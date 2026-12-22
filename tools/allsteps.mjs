// screenshot every step at its start (and optionally after completing it): node tools/allsteps.mjs [lang] [w] [h] [from] [to] [mode]
import { launch } from './lib/browser.mjs';
import { PORT } from './lib/paths.mjs';
import fs from 'fs';
const [lang = 'ru', w = '1280', h = '800', from = '0', to = '99', mode = 'start'] = process.argv.slice(2);
fs.mkdirSync('tmp/steps', { recursive: true });
const b = await launch();
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', (m) => {
  if (m.type() === 'error') console.log('ERR', m.text());
});
p.on('pageerror', (e) => console.log('PAGEERR', e.message, e.stack?.split('\n').slice(0, 3).join(' | ')));
await p.goto(`http://localhost:${PORT}/site/index.html?test=1&lang=${lang}`);
await p.waitForFunction('window.__sim', null, { timeout: 60000 });
await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 5000 }).catch(() => {});
const steps = await p.evaluate('window.__sim.steps.map(s=>s.id)');
for (let i = +from; i < Math.min(steps.length, +to + 1); i++) {
  await p.evaluate((i) => window.__sim.goto(i), i);
  if (mode === 'done')
    await p.evaluate(() => {
      const S = window.__sim;
      let g = 0;
      while (!S.state.stepDone && g++ < 20) S.completeAction();
    });
  await p.evaluate('window.__sim.renderOnce()');
  const f = `tmp/steps/${String(i).padStart(2, '0')}_${steps[i]}${mode === 'done' ? '_done' : ''}_${w}.jpg`;
  await p.screenshot({ path: f, type: 'jpeg', quality: 72 });
  console.log('shot', f);
}
await b.close();
