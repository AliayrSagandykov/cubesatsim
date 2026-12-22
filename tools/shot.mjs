import { launch } from './lib/browser.mjs';
import { PORT } from './lib/paths.mjs';
const jobs = process.argv.slice(2);
const b = await launch();
const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
p.on('console', (m) => {
  if (m.type() === 'error') console.log('ERR', m.text());
});
p.on('pageerror', (e) => console.log('PAGEERR', e.message));
for (const j of jobs) {
  const [q, out] = j.split('=>');
  await p.goto('http://localhost:' + PORT + '/tools/preview.html?' + q);
  await p.waitForFunction('window.__done===true', null, { timeout: 30000 });
  await p.screenshot({ path: out, type: 'jpeg', quality: 80 });
  console.log('ok', out);
}
await b.close();
