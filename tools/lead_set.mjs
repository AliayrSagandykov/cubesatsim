import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8765/site/index.html?lang=ru&step=solder-board3'); await p.waitForFunction('window.__sim && window.__sim.state', null, { timeout: 60000 });
const r = await p.evaluate(() => { const s = window.__sim; const ui = (s.eng || {}).ui; if (!ui) return 'no ui handle: ' + Object.keys(s).join(','); ui.settings(); const m = document.querySelector('#modal'); return { text: m.textContent.replace(/\s+/g, ' ').slice(0, 260), setVoice: !!m.querySelector('#setVoice') }; });
console.log(JSON.stringify(r), 'errors', errs.length);
await p.screenshot({ path: 'prev/settings.jpg', type: 'jpeg', quality: 80 });
await b.close();
