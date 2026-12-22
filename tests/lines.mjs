// The coach's lines can be skipped at once by everybody: three steps walked with quick taps, Space or Enter in the page
// as learners have it (running clock). From the first letter to the first action no line may hold the learner up.
import { area, fail, log, open } from './lib.mjs';
import { installReach, live } from './reach.mjs';

async function walk(level, how) {
  const { ctx, page: p, errors } = await open('ru', { width: 1280, height: 800 }, '&level=' + level);
  await installReach(p);
  await p.evaluate(() => window.__sim.startGuided(true));
  await live(p);
  let lines = 0;
  let worst = 0;
  for (const id of ['intro-safety', 'solder-board3', 'battery-chain']) {
    await p.evaluate((id) => window.__sim.goto(id), id);
    for (let k = 0; k < 30; k++) {
      const a = await p.evaluate(() => [window.__sim.beat(), window.__sim.coach.text.length]);
      if (a[0] !== 'say') break;
      // one line = two presses; measured inside the page, so the speed of the test machine does not count
      const ms = await p.evaluate(
        (how) =>
          new Promise((ok) => {
            const S = window.__sim;
            const c = S.eng.coach;
            const m = c.cur;
            const i = m.i;
            const t0 = performance.now();
            const press = () => {
              if (how === 'tap') document.querySelector('#coach .c-text').click();
              else if (how === 'stage') {
                const r = S.eng.canvas.getBoundingClientRect();
                S.eng.canvas.dispatchEvent(
                  new PointerEvent('pointerdown', {
                    clientX: r.left + 300,
                    clientY: r.top + 200,
                    pointerId: 5,
                    bubbles: true,
                    cancelable: true,
                  }),
                );
                S.eng.canvas.dispatchEvent(
                  new PointerEvent('pointerup', {
                    clientX: r.left + 300,
                    clientY: r.top + 200,
                    pointerId: 5,
                    bubbles: true,
                    cancelable: true,
                  }),
                );
              } else
                (document.activeElement || document.body).dispatchEvent(
                  new KeyboardEvent('keydown', {
                    key: how,
                    code: how === ' ' ? 'Space' : how,
                    bubbles: true,
                    cancelable: true,
                  }),
                );
            };
            press();
            if (c.cur !== m || c.cur.typed < c.cur.full.length) return ok('the first press does not finish the line');
            const rep = document.querySelector('#coach .c-reply');
            rep && how === 'tap' ? rep.click() : press();
            if (c.cur === m && m.i === i && !m.acked) return ok('the second press does not go on');
            ok(performance.now() - t0);
          }),
        how,
      );
      lines++;
      if (typeof ms === 'string') {
        fail(`${level} ${how} ${id}: ${ms}`);
        break;
      }
      worst = Math.max(worst, ms);
      if (ms > 300) fail(`${level} ${how} ${id}: a line held the learner up for ${Math.round(ms)} ms`);
    }
    await p.waitForTimeout(120);
    const b = await p.evaluate(() => {
      const S = window.__sim;
      const a = S.action();
      return {
        beat: S.beat(),
        locked: !!a?.locked,
        on: document.querySelectorAll('#askQ button:not(:disabled)').length,
      };
    });
    if (!['do', 'ask'].includes(b.beat) || (b.beat === 'ask' && (b.locked || !b.on)))
      fail(`${level} ${how} ${id}: no action or open question after the dialogue: ${JSON.stringify(b)}`);
  }
  // the safety cards: one press per rule, no waiting
  await p.evaluate(() => (window.__sim.goto('intro-safety'), window.__sim.flushCoach()));
  const n = await p.evaluate(() => {
    const S = window.__sim;
    let k = 0;
    while (S.action()?.d.type === 'safety' && k < 20) {
      const b = document.querySelector('#askQ .sf-ok:not(:disabled)');
      if (!b) return 'the button of a rule is locked';
      b.click();
      S.eng.ui.renderCard();
      k++;
    }
    return k;
  });
  if (typeof n === 'string' || n < 3) fail(`${level}: safety cards: ${n}`);
  const real = errors.filter((x) => !/setPointerCapture/.test(x)); // the made-up pointer of this test
  if (real.length) fail('console: ' + real[0]);
  log(
    `  ${level}, ${how === ' ' ? 'Space' : how}: ${lines} lines, the slowest ${worst.toFixed(0)} ms; ${n} safety cards`,
  );
  await ctx.close();
}
await area('lines', async () => {
  await walk('easy', 'tap');
  await walk('easy', 'stage');
  await walk('medium', ' ');
  await walk('hard', 'Enter');
});
