// v5 §5: saves written by v1–v4 load cleanly; malformed saves reset with a short notice instead of breaking.
import { proof, BASE } from './lib.mjs';
import { open } from '../tools/lib/browser.mjs';

await proof('saves', async (b) => {
  const base = BASE;
  const problems = [];
  const F = {
    v1: [{ lang: 'ru', step: 'solder-esp32', maxIdx: 7, settings: { sound: true, volume: 0.7 } }, 'solder-esp32'],
    v2: [
      {
        lang: 'kk',
        settings: { sound: true, settingsV2: true },
        guided: {
          step: 'frame-rods',
          action: 1,
          maxIdx: 17,
          mistakes: { solder: ['m.cold'] },
          version: 'pads',
          started: true,
        },
      },
      'frame-rods',
    ],
    v3: [
      {
        lang: 'en',
        settings: { sound: false, settingsV2: true, coach: 'full' },
        guided: {
          step: 'battery-bms',
          action: 0,
          maxIdx: 23,
          mistakes: {},
          version: 'pins',
          started: true,
          level: 'hard',
          ideas: ['legs', 'joint'],
          gates: ['solder'],
        },
        sandbox: { level: 'easy', done: ['solder-header'], faults: {} },
        heard: { 'coach.start|en|hard': 1 },
      },
      'battery-bms',
    ],
    v4: [
      {
        lang: 'ru',
        settings: { sound: true, settingsV2: true, music: true, musicVolume: 0.3 },
        guided: {
          step: 'case-usb',
          action: 0,
          maxIdx: 33,
          mistakes: {},
          version: 'pads',
          started: true,
          level: 'medium',
          ideas: [],
          gates: [],
          replied: ['intro-welcome', 'case-usb'],
        },
        introSaid: true,
        fluxSaid: true,
        easyIronSaid: false,
      },
      'case-usb',
    ],
    oddValues: [
      {
        lang: 'ru',
        guided: {
          step: 'solder-reg',
          action: 'x',
          maxIdx: null,
          mistakes: [],
          version: 'nopads',
          started: true,
          level: 'expert',
          ideas: 'legs',
        },
      },
      'solder-reg',
    ],
    brokenGuided: [{ lang: 'ru', guided: 'oops' }, 'intro-welcome', true],
    unknownStep: [
      { lang: 'ru', guided: { step: 'no-such-step', action: 2, maxIdx: 5, started: true } },
      'intro-welcome',
      true,
    ],
    garbage: ['{not json', 'intro-welcome'],
  };
  for (const [name, [save, expect, notice]] of Object.entries(F)) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await ctx.addInitScript(
      (v) => {
        try {
          localStorage.setItem('wso-cubesat-sim-v1', v);
        } catch (e) {
          /* */
        }
      },
      typeof save === 'string' ? save : JSON.stringify(save),
    );
    await page.goto(base + '?test=1');
    await page.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 });
    await page.waitForTimeout(900);
    const toast = await page.evaluate(() => document.getElementById('toast')?.textContent || '');
    const r = await page.evaluate(() => {
      const S = window.__sim;
      S.startGuided(false);
      return { step: S.state.stepId, maxIdx: S.eng.G.maxIdx };
    });
    if (r.step !== expect) problems.push(`${name}: continued at ${r.step}, expected ${expect}`);
    if (notice && !/сохранение|save|сақталған/i.test(toast))
      problems.push(`${name}: no reset notice (toast "${toast}")`);
    if (errors.length) problems.push(`${name}: errors ${errors.slice(0, 2).join(' | ')}`);
    console.log(
      `  ${name}: continues at ${r.step} (unlocked to ${r.maxIdx})${notice ? ', notice: «' + toast.trim().slice(0, 60) + '»' : ''}`,
    );
    await ctx.close();
  }
  // no WebGL2 → a clear message in three languages, no crash
  {
    const ctx = await b.newContext();
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await ctx.addInitScript(() => {
      const g = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (k, o) {
        return /webgl/.test(k) ? null : g.call(this, k, o);
      };
    });
    await page.goto(base + '?test=1');
    await page.waitForTimeout(2500);
    const msg = await page.evaluate(() => document.getElementById('ldMsg')?.textContent || '');
    if (!/WebGL/.test(msg) || msg.split('\n').length < 3)
      problems.push('no-WebGL2 message missing: ' + msg.slice(0, 80));
    else console.log('  no WebGL2: «' + msg.replace(/\n/g, ' | ').slice(0, 160) + '…»');
    if (errs.length) problems.push('no-WebGL2 errors: ' + errs.join(' | '));
    await ctx.close();
  }
  return { checks: 1, problems };
});
