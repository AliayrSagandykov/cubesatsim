// v5 §8 proof: the handbook opens from every entry point and closes back to exactly the same game state.
import { proof, args, BASE } from './lib.mjs';
import { open } from '../tools/lib/browser.mjs';

await proof('handbook', async (b) => {
  const base = BASE;
  const problems = [];
  let checks = 0;
  const state = (p) =>
    p.evaluate(() => {
      const S = window.__sim;
      const a = S.action();
      return JSON.stringify({
        step: S.state.stepId,
        act: S.state.actionIdx,
        beat: S.beat(),
        tool: S.state.tool,
        paused: S.state.paused,
        cam: S.camPose().p.map((x) => x.toFixed(2)),
        coach: S.coach.text,
        prog: a ? a.checklist().map((x) => x.count) : null,
        clockPaused: S.eng.ui.hb.open,
      });
    });
  for (const vps of (args.vps || '1470x800,390x844,1024x600').split(',')) {
    const [w, h] = vps.split('x').map(Number);
    const touch = w < 700;
    const { ctx, page, errors } = await open(b, base, { width: w, height: h }, '&lang=ru&level=medium');
    const tap = async (sel) => {
      const r = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        if (!el || !el.offsetParent) return null;
        el.scrollIntoView({ block: 'nearest' });
        const q = el.getBoundingClientRect();
        return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
      }, sel);
      if (!r) return false;
      if (touch) await page.touchscreen.tap(r.x, r.y);
      else await page.mouse.click(r.x, r.y);
      await page.waitForTimeout(120);
      return true;
    };
    const isOpen = () => page.evaluate(() => window.__sim.eng.ui.hb.open);
    const closeHb = async () => {
      await tap('#hbPop .hb-x');
    };
    await page.evaluate(() => {
      const S = window.__sim;
      S.startGuided(true);
      S.goto('battery-bms');
      for (let g = 0; g < 8 && S.beat() !== 'do'; g++) {
        S.flushCoach();
        S.advance();
      }
    });
    const entries = {
      'top bar': async () => tap('#btnBook'),
      '"?" pop-up': async () => {
        const a = await tap('#coach .c-help');
        const st = await page.evaluate(() => ({
          hp: !document.getElementById('helpPop').classList.contains('hidden'),
          b: !!document.querySelector('#helpPop .hp-book')?.offsetParent,
        }));
        const r = await tap('#helpPop .hp-book');
        if (!r) console.log('   debug ?', a, JSON.stringify(st));
        return r;
      },
      'pill link': async () => tap('#coach .c-obj-i'),
      'tool right-click': async () => {
        if (touch) return 'skip';
        const r = await page.evaluate(() =>
          document.querySelector('.tool[data-tool="stripper"]').getBoundingClientRect().toJSON(),
        );
        await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2, { button: 'right' });
        await page.waitForTimeout(100);
        return true;
      },
      'tool long-press': async () => {
        const r = await page.evaluate(() =>
          document.querySelector('.tool[data-tool="iron"]').getBoundingClientRect().toJSON(),
        );
        await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
        await page.mouse.down();
        await page.waitForTimeout(800);
        await page.mouse.up();
        await page.waitForTimeout(100);
        return true;
      },
      'tool "i" key': async () => {
        if (touch) return 'skip';
        await page.focus('.tool[data-tool="driver"]');
        await page.keyboard.press('i');
        await page.waitForTimeout(100);
        return true;
      },
      'pause menu': async () => {
        await tap('#btnPause');
        return tap('#pBook');
      },
    };
    for (const [name, fn] of Object.entries(entries)) {
      const before = await state(page);
      const r = await fn();
      if (r === 'skip') continue;
      checks++;
      if (!r || !(await isOpen())) {
        problems.push(`${vps}: handbook did not open from ${name}`);
        continue;
      }
      const card = await page.evaluate(
        () =>
          document.querySelector('#hbPop .hb-card')?.dataset.card ||
          document.querySelector('#hbPop .hb-tab[aria-selected="true"]').dataset.tab,
      );
      await page.waitForTimeout(500); // time passes while it is open: the game clock must not run
      await closeHb();
      if (name === 'pause menu') await tap('#pResume');
      const after = await state(page);
      if (await isOpen()) problems.push(`${vps}: handbook did not close (${name})`);
      if (before !== after)
        problems.push(`${vps}: state changed after the handbook from ${name}:\n    ${before}\n    ${after}`);
      console.log(`  ok ${vps} ${name}: opened (${card}), closed back to the same state`);
    }
    // the tools step: each picked tool is introduced by its card
    await page.evaluate(() => {
      const S = window.__sim;
      S.goto('intro-tools');
      for (let g = 0; g < 8 && S.beat() !== 'do'; g++) {
        S.flushCoach();
        S.advance();
      }
      S.renderOnce();
    });
    const m = await page.evaluate(() => {
      const S = window.__sim;
      const a = S.action();
      const it = S.markers().find((x) => x.id === a.prefix + '0');
      const c = document.getElementById('gl').getBoundingClientRect();
      return { x: c.x + it.x, y: c.y + it.y };
    });
    if (touch) await page.touchscreen.tap(m.x, m.y);
    else await page.mouse.click(m.x, m.y);
    await page.waitForTimeout(500);
    checks++;
    const card = await page.evaluate(() => document.querySelector('#hbPop .hb-card')?.dataset.card);
    if (card !== 'tool:iron') problems.push(`${vps}: picking the iron in the tools step showed ${card}`);
    else console.log(`  ok ${vps} tools step: the picked iron opens its card`);
    await closeHb();
    if (errors.length) problems.push(`${vps} console: ${errors.slice(0, 3).join(' | ')}`);
    await ctx.close();
  }
  return { checks, problems };
});
