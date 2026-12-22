import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
for (const url of ['http://localhost:8765/site/index.html?lang=ru&step=solder-board3', 'file:///home/claude/sim/dist/CubeSat_Assembly_Simulator.html?lang=ru&step=solder-board3']) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => { const log = (window.__vl = []); class U { constructor(t) { this.text = t; } }
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ name: 'Google русский', lang: 'ru-RU' }], speak(u) { log.push(u.text); }, cancel() {}, addEventListener() {} }, configurable: true }); window.SpeechSynthesisUtterance = U; });
  const p = await ctx.newPage(); const errs = []; p.on('console', m => { if (m.type()==='error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE '+e.message));
  await p.goto(url); await p.waitForFunction('window.__sim && window.__sim.state', null, { timeout: 60000 });
  await p.mouse.click(640, 400); await p.keyboard.press('h'); await p.waitForTimeout(2500);
  const spoken = await p.evaluate(() => window.__vl.length);
  const bubble = await p.evaluate(() => (document.querySelector('#coach .c-text')?.textContent || '').slice(0, 60));
  const replayHidden = await p.evaluate(() => document.querySelector('#coach .c-replay')?.hidden);
  await p.evaluate(() => window.__sim.e?.ui?.openSettings ? window.__sim.e.ui.openSettings() : document.querySelector('#btnPause')?.click());
  await p.waitForTimeout(400);
  const hasVoiceRow = await p.evaluate(() => !!document.querySelector('#setVoice') || /Голос/.test(document.querySelector('#modal')?.textContent || ''));
  console.log(url.slice(0, 8), 'spoken:', spoken, '| bubble:', bubble, '| replay hidden:', replayHidden, '| voice row in settings:', hasVoiceRow, '| errors:', errs.length);
  await ctx.close();
}
await b.close();
