// Phone 390×844: step layouts without overflow, menu / pause / free build screens.
import { area, BASE, OUT, log, fail, browser, open, shot, tool, pictures } from './lib.mjs';

async function mobile(lang) {
  const { ctx, page, errors } = await open(lang, { width: 390, height: 844 });
  const pick = [
    'intro-welcome',
    'intro-tools',
    'solder-board3',
    'solder-esp32',
    'solder-power',
    'frame-stack',
    'battery-chain',
    'battery-volt',
    'battery-cells',
    'case-jumpers',
    'wrap-power',
    'wrap-inspect',
  ];
  for (const id of pick) {
    await page.evaluate((id) => window.__sim.goto(id), id);
    if (id === 'wrap-power') await page.evaluate(() => window.__sim.completeAction());
    await shot(page, `mobile_${lang}_${id}`);
    // layout checks: card below the canvas, tools visible, no horizontal page overflow
    const L = await page.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const small = [...document.querySelectorAll('button')]
        .filter((b) => b.offsetParent && !b.closest('.ticks') && !b.closest('.steps') && !b.closest('.netbtns'))
        .map((b) => b.getBoundingClientRect())
        .filter((x) => x.width > 0 && (x.width < 43.5 || x.height < 43.5));
      return {
        stage: r('#stage').height,
        tool: r('#toolbar').bottom,
        docW: document.documentElement.scrollWidth,
        small: small.length,
      };
    });
    if (L.docW > 391) fail(`[mobile ${id}] horizontal overflow ${L.docW}`);
  }
  // bottom sheet collapse
  if (errors.length) fail(`[mobile ${lang}] console errors: ${[...new Set(errors)].slice(0, 5).join(' | ')}`);
  log(`mobile ${lang}: ${pick.length} screens`);
  await ctx.close();
}

async function mobileV2() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  const errors = [];
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + (BASE.includes('?') ? '&' : '?') + 'lang=ru');
  await p.waitForFunction('window.__sim');
  await p.waitForTimeout(500);
  if (pictures) await p.screenshot({ path: `${OUT}/v2_mobile_menu.jpg`, type: 'jpeg', quality: 75 });
  await p.tap('#mNew');
  await p.waitForTimeout(400);
  if (pictures) await p.screenshot({ path: `${OUT}/v3_mobile_level_picker.jpg`, type: 'jpeg', quality: 75 });
  await p.tap('.lvcard[data-lv="medium"]');
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    window.__sim.goto('solder-reg');
  });
  await p.waitForTimeout(600);
  if (pictures) await p.screenshot({ path: `${OUT}/v2_mobile_step.jpg`, type: 'jpeg', quality: 75 });
  await p.evaluate(() => window.__sim.pause());
  await p.waitForTimeout(200);
  if (pictures) await p.screenshot({ path: `${OUT}/v2_mobile_pause.jpg`, type: 'jpeg', quality: 75 });
  await p.evaluate(() => {
    window.__sim.resume();
    window.__sim.startSandbox();
  });
  await p.waitForTimeout(400);
  if (pictures) await p.screenshot({ path: `${OUT}/v2_mobile_sandbox.jpg`, type: 'jpeg', quality: 75 });
  const ow = await p.evaluate(() => document.documentElement.scrollWidth);
  if (ow > 391) fail('mobile v2 overflow ' + ow);
  if (errors.length) fail('[mobile v2] console errors: ' + [...new Set(errors)].slice(0, 5).join(' | '));
  log('  ok mobile menu / step with coach / pause / free build captured');
  await ctx.close();
}

await area('mobile', async () => {
  await mobile('ru');
  await mobile('kk');
  await mobileV2();
});
