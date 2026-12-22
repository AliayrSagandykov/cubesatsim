import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=document-user-activation-required'] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
await p.goto('http://localhost:8765/site/index.html?lang=ru'); await p.waitForFunction('window.__sim && window.__sim.state', null, { timeout: 60000 });
const snap = async (tag) => console.log(tag, JSON.stringify(await p.evaluate(() => { const a = window.__sim.eng.audio; if (!a.__patched) { a.__patched = true; a.__calls = 0; a.__okc = 0; const ot = a.tone.bind(a), on = a.noise.bind(a); a.tone = (...x) => { a.__calls++; if (a.ok()) a.__okc++; return ot(...x); }; a.noise = (...x) => { a.__calls++; if (a.ok()) a.__okc++; return on(...x); }; } return { enabled: a.enabled, suspended: a.suspended, ctx: a.ctx ? a.ctx.state : null, vol: a.volume, calls: a.__calls, ok: a.__okc, mode: window.__sim.eng.mode, paused: window.__sim.eng.paused, settings: window.__sim.state.settings }; })));
await snap('loaded');
await p.click('#mNew').catch(e => console.log('no #mNew', e.message.slice(0,60))); await p.waitForTimeout(600); await snap('after Новая сборка');
const lv = p.locator('.lvcard').nth(1); if (await lv.count()) { await lv.click(); await p.waitForTimeout(1200); } await snap('after level');
for (let i = 0; i < 4; i++) { await p.mouse.click(400 + i * 40, 300); await p.waitForTimeout(400); }
await snap('after canvas clicks');
await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__sim.completeAction(); }); await p.waitForTimeout(600); await snap('after actions');
await p.click('#btnNext').catch(()=>{}); await p.waitForTimeout(500); await snap('after next');
console.log('errors', errs.length, errs.slice(0, 3));
await b.close();
