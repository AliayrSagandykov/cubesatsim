import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const errs=[]; p.on('console', m => { if (m.type()==='error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE '+e.message));
await p.goto('http://localhost:8765/site/index.html?lang=ru&step=solder-reg');
await p.waitForFunction('window.__sim && window.__sim.state', null, {timeout:60000});
await p.waitForTimeout(2500);
await p.screenshot({path:'prev/lm_1.jpg',type:'jpeg',quality:80});
for (let i=0;i<12;i++){ const d=await p.evaluate(()=>{const s=window.__sim; if(s.state&&s.e&&s.e.stepDone) return true; s.completeAction(); return false;}).catch(()=>false); await p.waitForTimeout(250); }
await p.waitForTimeout(1500);
await p.screenshot({path:'prev/lm_2.jpg',type:'jpeg',quality:80});
console.log('errors', errs.length, errs.slice(0,3));
await b.close();
