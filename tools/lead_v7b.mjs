// lead reproduction: the gate button ("Понял") after a wrong answer — is it on screen and clickable?
import { launch } from './lib/browser.mjs';
import { STANDALONE } from './lib/paths.mjs';
const b = await launch(); const log = [];
const url = (STANDALONE.startsWith('file:') ? STANDALONE : 'file://' + STANDALONE);
for (const [W, H, lang] of [[1470, 800, 'ru'], [1280, 680, 'ru'], [1024, 600, 'ru'], [1024, 600, 'kk'], [390, 844, 'ru'], [390, 844, 'kk'], [844, 390, 'ru']]) {
  const mob = W < 700 || H < 500; const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: mob, isMobile: mob });
  const page = await ctx.newPage();
  await page.goto(url + `?lang=${lang}&level=medium`); await page.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 }); await page.waitForTimeout(800);
  await page.evaluate(() => window.__sim.startGuided(true)); await page.waitForTimeout(500);
  let n = 0;
  for (const id of ['solder-header', 'solder-board3', 'solder-esp32', 'solder-reg', 'solder-power', 'battery-polarity', 'battery-volt', 'frame-stack', 'case-jumpers']) {
    await page.evaluate((id) => window.__sim.goto(id), id);
    let ask = false;
    for (let k = 0; k < 40; k++) { if (await page.evaluate(() => window.__sim.beat()) === 'ask') { ask = true; break; } await page.evaluate(() => { const S = window.__sim; S.flushCoach && S.flushCoach(); if (S.beat() === 'do') S.completeAction(); else S.advance(); }); await page.waitForTimeout(100); }
    if (!ask) continue;
    await page.waitForTimeout(700);
    // click answers from the last one (more often wrong) until something other than plain answers shows
    for (let k = 0; k < 2; k++) {
      const pos = await page.evaluate(() => { const bs = [...document.querySelectorAll('#askBody .qz-btn')].filter((x) => x.offsetParent && !x.disabled); const x = bs[bs.length - 1]; if (!x) return null; const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      if (!pos) break;
      await page.mouse.click(pos[0], pos[1]); await page.waitForTimeout(1600);
      const st = await page.evaluate(() => ({ beat: window.__sim.beat(), btns: [...document.querySelectorAll('button')].filter((x) => x.offsetParent && x.closest('#coach,#askBody,#ask,#modal')).map((x) => { const r = x.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2; const top = document.elementFromPoint(cx, cy); const ok = top === x || x.contains(top); return [x.textContent.trim().slice(0, 18), (x.className || '').slice(0, 24), Math.round(r.top), Math.round(r.bottom), ok ? 'ok' : (cy > innerHeight || cy < 0 ? 'OFFSCREEN' : 'COVERED by ' + (top ? (top.id || top.className || top.tagName).toString().slice(0, 30) + '<' + (top.closest('[id]')?.id) : '?'))]; }) }));
      const bad = st.btns.filter((x) => x[4] !== 'ok');
      await page.evaluate(() => window.__sim.renderOnce()); const f = `prev/b_${W}x${H}_${lang}_${id}_${k}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 70 });
      log.push([`${W}x${H} ${lang}`, id, 'click' + k, st.beat, bad.length ? 'BAD ' + JSON.stringify(bad) : 'all clickable', JSON.stringify(st.btns.map((x) => x[0] + '@' + x[2] + '-' + x[3]))]);
      n++; if (st.beat !== 'ask') break;
    }
    if (n >= 6) break;
  }
  await ctx.close();
}
console.log(log.map((l) => l.join(' | ')).join('\n')); await b.close();
