// lead reproduction for the v7 round (layers, pause, "Got it" button, emphasis, hints, menu language)
import { launch } from './lib/browser.mjs';
import { STANDALONE } from './lib/paths.mjs';
const b = await launch(); const log = [];
const shot = async (page, name) => { await page.evaluate(() => window.__sim.renderOnce()); await page.screenshot({ path: `prev/${name}.jpg`, type: 'jpeg', quality: 72 }); };
for (const [W, H] of [[1470, 800], [1280, 680], [390, 844]]) {
  const mob = W < 700; const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: mob, isMobile: mob });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const url = (STANDALONE.startsWith('file:') ? STANDALONE : 'file://' + STANDALONE) + '?lang=ru&level=medium';
  await page.goto(url); await page.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 }); await page.waitForTimeout(1200);
  await shot(page, `a_${W}_menu`);
  await page.evaluate(() => window.__sim.startGuided(true)); await page.waitForTimeout(800);
  // say beat + Escape
  await page.evaluate(() => window.__sim.goto('solder-board3')); await page.waitForTimeout(1500); await shot(page, `a_${W}_say`);
  await page.keyboard.press('Escape'); await page.waitForTimeout(600); await shot(page, `a_${W}_say_esc`);
  log.push([W, 'say+esc paused', await page.evaluate(() => window.__sim.eng.paused)]);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  // find an ask beat
  let found = null;
  for (const id of ['solder-header', 'solder-board3', 'solder-esp32', 'solder-reg', 'battery-polarity', 'battery-volt']) {
    await page.evaluate((id) => window.__sim.goto(id), id);
    for (let k = 0; k < 40 && !found; k++) {
      const bt = await page.evaluate(() => window.__sim.beat());
      if (bt === 'ask') { found = id; break; }
      await page.evaluate(() => { const S = window.__sim; S.flushCoach && S.flushCoach(); if (S.beat() === 'do') S.completeAction(); else S.advance(); });
      await page.waitForTimeout(120);
    }
    if (found) break;
  }
  log.push([W, 'ask found in', found]);
  if (found) {
    await page.waitForTimeout(900); await shot(page, `a_${W}_ask`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(600); await shot(page, `a_${W}_ask_esc`);
    log.push([W, 'ask+esc paused', await page.evaluate(() => window.__sim.eng.paused), 'pauseOv z', await page.evaluate(() => getComputedStyle(document.getElementById('pauseOv')).zIndex), 'top el at centre', await page.evaluate(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return e ? (e.id || e.className || e.tagName) + ' < ' + (e.closest('[id]')?.id) : null; })]);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    // wrong answer: click the answer buttons until an explanation / "Понял" gate shows
    const btns = await page.evaluate(() => [...document.querySelectorAll('#coach button, #modal button')].filter((x) => x.offsetParent).map((x) => ({ t: x.textContent.trim().slice(0, 40), c: x.className, r: x.getBoundingClientRect().toJSON() })));
    log.push([W, 'buttons in ask', JSON.stringify(btns.map((x) => [x.t, x.c, Math.round(x.r.top), Math.round(x.r.bottom)]))]);
    // click answers one by one, screenshot after each (a wrong one gives the explanation + gate button)
    for (let k = 0; k < 3; k++) {
      const pos = await page.evaluate((k) => { const bs = [...document.querySelectorAll('#coach .c-opts button, #coach .opt, #coach button.ans, #coach .c-answers button')].filter((x) => x.offsetParent); const x = bs[k]; if (!x) return null; const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, bs.length]; }, k);
      if (!pos) break;
      await page.mouse.click(pos[0], pos[1]); await page.waitForTimeout(1500); await shot(page, `a_${W}_ask_click${k}`);
      const st = await page.evaluate(() => ({ beat: window.__sim.beat(), btns: [...document.querySelectorAll('#coach button')].filter((x) => x.offsetParent).map((x) => { const r = x.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [x.textContent.trim().slice(0, 24), x.className.slice(0, 30), Math.round(r.top), Math.round(r.bottom), innerHeight, top === x || x.contains(top) ? 'clickable' : 'COVERED by ' + (top ? (top.id || top.className) : 'nothing/offscreen')]; }) }));
      log.push([W, 'after click ' + k, JSON.stringify(st)]);
      if (st.beat !== 'ask') break;
    }
  }
  log.push([W, 'errors', errs.length]);
  await ctx.close();
}
console.log(log.map((l) => l.join(' | ')).join('\n')); await b.close();
