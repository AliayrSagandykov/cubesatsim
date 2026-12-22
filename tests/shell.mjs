// Main menu, level picker, pause (timers freeze), back to menu, continue after reload; pin counts; coach keys.
import { area, BASE, OUT, log, fail, browser, hold, pictures } from './lib.mjs';

async function shellTests() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  p.on('pageerror', (e) => errors.push(e.message));
  const url = BASE + (BASE.includes('?') ? '&' : '?') + 'lang=ru';
  await p.goto(url);
  await p.waitForFunction('window.__sim');
  await p.waitForTimeout(600);
  // fresh browser → menu without a save
  let m = await p.evaluate(() => ({
    mode: window.__sim.state.mode,
    cont: !!document.getElementById('mContinue'),
    btns: [...document.querySelectorAll('#menu .m-btn')].map((b) => b.textContent.trim()),
  }));
  if (m.mode !== 'menu' || m.cont) fail('shell: fresh load should show the menu without «Продолжить»');
  else log('  ok menu without save:', m.btns.join(' | '));
  if (pictures) await p.screenshot({ path: `${OUT}/v2_menu_nosave.jpg`, type: 'jpeg', quality: 75 });
  // v7: the language in the main menu — the large row and the pills of the top bar, with a real mouse; remembered
  for (const [sel, want] of [
    ['#mLang-kk', 'kk'],
    ['#mLang-en', 'en'],
    ['.langs [data-lang="ru"]', 'ru'],
    ['#mLang-kk', 'kk'],
  ]) {
    const b = await p.locator(sel).boundingBox();
    await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    const r = await p.evaluate(() => ({
      lang: window.__sim.state.lang,
      cur: document.querySelector('.m-lang.cur')?.lang,
      title: document.querySelector('#menu h1').textContent,
      h: [...document.querySelectorAll('.m-lang, #mFree')].map((x) => Math.round(x.getBoundingClientRect().height)),
      top: new Set([...document.querySelectorAll('.m-lang')].map((x) => Math.round(x.getBoundingClientRect().top)))
        .size,
    }));
    if (r.lang !== want || r.cur !== want) fail(`menu language: ${sel} → ${JSON.stringify(r)}`);
    if (r.top !== 1 || new Set(r.h).size !== 1)
      fail('menu language: not one row of the height of the menu buttons: ' + r.h);
  }
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem(window.__sim.config.storageKey)).lang);
  if (saved !== 'kk') fail('menu language is not remembered: ' + saved);
  await p.goto(BASE);
  await p.waitForFunction('window.__sim');
  if ((await p.evaluate(() => window.__sim.state.lang)) !== 'kk') fail('menu language is lost after a reload');
  else log('  ok languages in the menu: large row and top bar, remembered after a reload');
  await p.click('#mLang-ru');
  // static checks: coach keys in 3 languages, module pin counts
  const keys = await p.evaluate(() => window.__sim.keysWithPrefix('coach.'));
  const bad = [];
  const empties = await p.evaluate(() =>
    window.__sim
      .strings('coach.')
      .filter(([k, v]) => v.length !== 3 || v.some((x) => !x || !String(x).trim()))
      .map(([k]) => k),
  );
  if (bad.length || empties.length) fail('coach keys incomplete: ' + [...bad, ...empties].slice(0, 5).join(', '));
  else log(`  ok ${keys.length} coach.* keys present in kk/ru/en`);
  const pins = await p.evaluate(() => {
    const S = window.__sim;
    const out = [];
    for (const [k, mo] of Object.entries(S.config.board3.modules)) {
      const pads = S.world.modPins[k].length,
        hdr = S.world.o3('h_' + k).children[0].children.find((c) => c.isInstancedMesh)?.count,
        holes = S.world.joints.get('b3_' + k).pts.length,
        fits = mo.size[0] >= mo.pins.length * 2.54;
      out.push({ k, pads, hdr, holes, fits });
    }
    return out;
  });
  const real = { bmp: 6, sht: 4, bh: 5, hmc: 5, gy: 8, gps: 4 };
  const pinBad = pins.filter((x) => x.pads !== real[x.k] || x.hdr !== real[x.k] || x.holes !== real[x.k] || !x.fits);
  if (pinBad.length) fail('pin counts: ' + JSON.stringify(pinBad));
  else log('  ok pads == header pins == footprint holes (BMP280 6, SHT3x 4, BH1750 5, HMC5883L 5, GY-521 8, GPS 4)');
  // start a new build, progress into a step with an action done, pause freezes timers, back to menu, continue resumes
  await p.click('#mNew');
  await p.waitForTimeout(300);
  if (pictures) await p.screenshot({ path: `${OUT}/v3_level_picker.jpg`, type: 'jpeg', quality: 75 });
  if (!(await p.locator('.lvcard').count())) fail('shell: «Новая сборка» did not show the level picker');
  else
    log(
      '  ok level picker: ' +
        (await p.locator('.lvcard').allTextContents()).map((x) => x.replace(/\s+/g, ' ').trim()).join(' | '),
    );
  await p.click('.lvcard[data-lv="medium"]');
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    const S = window.__sim;
    S.goto('solder-board3');
    S.flushCoach();
    S.completeAction();
  });
  const before = await p.evaluate(() => [window.__sim.state.stepId, window.__sim.state.actionIdx]);
  // pause during a heating hold: elapsed time must not advance
  await p.evaluate(() => {
    const S = window.__sim;
    S.goto('bottom-melt');
    S.flushCoach();
    S.tool('iron');
  });
  await p.waitForTimeout(200);
  const hm = (await p.evaluate('window.__sim.markers()')).find((x) => x.id === 'a:h');
  await p.mouse.move(hm.x, hm.y);
  await p.mouse.down();
  await p.waitForTimeout(800);
  await p.keyboard.press('Escape');
  const h1 = await p.evaluate(() => window.__sim.action().heat);
  await p.waitForTimeout(1500);
  const h2 = await p.evaluate(() => window.__sim.action().heat);
  const ov = await p.evaluate(() => !document.getElementById('pauseOv').classList.contains('hidden'));
  if (pictures) await p.screenshot({ path: `${OUT}/v2_pause.jpg`, type: 'jpeg', quality: 75 });
  if (!ov || Math.abs(h2 - h1) > 0.01) fail(`pause: overlay ${ov}, heat moved ${h1} → ${h2}`);
  else log(`  ok pause overlay; heating frozen at ${(h1 * 100).toFixed(0)}%`);
  await p.click('#pResume');
  await p.mouse.up();
  await p.evaluate(() => {
    const S = window.__sim;
    S.goto('solder-board3');
    S.flushCoach();
    S.completeAction();
  });
  await p.evaluate(() => window.__sim.pause());
  await p.click('#pMenu');
  await p.waitForTimeout(300);
  m = await p.evaluate(() => ({
    mode: window.__sim.state.mode,
    cont: document.getElementById('mContinue')?.textContent || '',
  }));
  if (m.mode !== 'menu' || !m.cont) fail('shell: «В главное меню» lost the save');
  else log('  ok back in menu with «Продолжить»: ' + m.cont.replace(/\s+/g, ' '));
  if (pictures) await p.screenshot({ path: `${OUT}/v2_menu_save.jpg`, type: 'jpeg', quality: 75 });
  // reload the page: continue resumes the same step and action
  await p.reload();
  await p.waitForFunction('window.__sim');
  await p.waitForTimeout(400);
  await p.click('#mContinue');
  await p.waitForTimeout(300);
  const after = await p.evaluate(() => [window.__sim.state.stepId, window.__sim.state.actionIdx]);
  if (after.join() !== before.join()) fail(`continue: expected ${before} got ${after}`);
  else log(`  ok continue after reload → ${after.join(' / action ')}`);
  await p.evaluate(() => {
    window.__sim.renderOnce();
  });
  if (pictures) await p.screenshot({ path: `${OUT}/v2_step_intro.jpg`, type: 'jpeg', quality: 75 });
  if (errors.length) fail('[shell] console errors: ' + [...new Set(errors)].slice(0, 5).join(' | '));
  await ctx.close();
}

await area('shell', async () => {
  await shellTests();
});
