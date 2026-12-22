// quick dev screenshot: node tools/peek.mjs "step=intro-tools&lang=ru" out.jpg [w] [h] [js-before-shot]
import { launch } from './lib/browser.mjs';
import { PORT } from './lib/paths.mjs';
import fs from 'fs';
fs.mkdirSync('tmp', { recursive: true });
const [q = '', out = 'tmp/dev.jpg', w = '1280', h = '800', js = ''] = process.argv.slice(2);
const b = await launch();
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') console.log(m.type().toUpperCase(), m.text());
});
p.on('pageerror', (e) => console.log('PAGEERR', e.message, e.stack?.split('\n').slice(0, 4).join(' | ')));
const t0 = Date.now();
await p.goto('http://localhost:' + PORT + '/site/index.html?' + (q.startsWith('!') ? q.slice(1) : 'test=1&' + q));
await p.waitForFunction('window.__sim', null, { timeout: 60000 }).catch(async (e) => {
  await p.screenshot({ path: 'tmp/fail.jpg' });
  throw e;
});
await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 5000 }).catch(() => {});
console.log('boot ms', Date.now() - t0);
if (js) {
  const r = await p.evaluate(js);
  if (r !== undefined) console.log('JS:', JSON.stringify(r).slice(0, 2000));
}
await p.evaluate('window.__sim.renderOnce()');
await p.screenshot({ path: out, type: 'jpeg', quality: 80 });
console.log('ok', out, Date.now() - t0, 'ms');
await b.close();
