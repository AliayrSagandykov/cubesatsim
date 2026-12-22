// Captures the v3 screens at 1280×800 and 390×844 and fails on console errors.
import { area, BASE, log, fail, open, shot } from './lib.mjs';

// screenshots of every v3 screen (desktop 1280×800 and mobile 390×844)
async function v3Shots(vp, tag) {
  const { ctx, page: p, errors } = await open('ru', vp, '&level=medium');
  const E = (f, a) => p.evaluate(f, a);
  const sh = (n) => shot(p, `v3_${tag}_${n}`);
  const lv = async (l) => {
    await p.goto(`${BASE}${BASE.includes('?') ? '&' : '?'}test=1&lang=ru&level=${l}`);
    await p.waitForFunction('window.__sim && window.__sim.steps');
    await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 5000 }).catch(() => {});
  };
  await E(() => {
    const S = window.__sim;
    S.goto('intro-welcome');
    S.flushCoach();
  });
  await sh('mission');
  await E(() => {
    const S = window.__sim;
    S.goto('solder-esp32');
    S.flushCoach();
  });
  await sh('next_locked');
  await E(() => {
    const S = window.__sim;
    S.goto('solder-reg');
    S.flushCoach();
    while (S.action().d.type !== 'check') S.completeAction();
    S.flushCoach();
    S.action().locked = false;
    S.action().refresh();
  });
  await p.waitForTimeout(50);
  await sh('check');
  await E(() => {
    const S = window.__sim;
    let g = 0;
    while (!S.state.stepDone && g++ < 5) S.answer(true);
    S.flushCoach();
    S.eng.ui.updateNext(true);
  });
  await sh('next_unlocked');
  await E(() => {
    const S = window.__sim;
    S.goto('test-radio');
    S.flushCoach();
    while (!S.action().d.recap) {
      S.answer(true);
      S.flushCoach();
    }
    const a = S.action();
    a.locked = false;
    a.refresh();
  });
  await p.waitForTimeout(50);
  await sh('gate');
  for (const [id, n] of [
    ['test-sensors', 'sensors'],
    ['test-brain', 'brain'],
    ['test-radio', 'radio'],
    ['test-power', 'power'],
  ]) {
    await E((id) => {
      const S = window.__sim;
      S.goto(id);
      S.flushCoach();
      if (id !== 'test-sensors' && id !== 'test-brain') {
        S.answer();
        S.answer();
      }
    }, id);
    await p.waitForTimeout(100);
    await sh('test_' + n);
  }
  await E(() => {
    const S = window.__sim;
    S.goto('test-functional');
    S.flushCoach();
    S.action().run();
  });
  await p.waitForTimeout(100);
  await sh('test_functional');
  await E(() => {
    const S = window.__sim;
    S.goto('wrap-flight');
    S.flushCoach();
    const a = S.action();
    a.launch();
  });
  await p.waitForTimeout(150);
  await E(() => {
    const a = window.__sim.action();
    if (a && a.d.type === 'flight') {
      a.t = 30;
      a.tick?.();
    }
    window.__sim.flushCoach();
  });
  await sh('flight');
  await E(() => {
    const S = window.__sim;
    S.goto('wrap-faults');
    S.flushCoach();
    S.action().power();
    S.flushCoach();
  });
  await p.waitForTimeout(100);
  await E(() => window.__sim.flushCoach());
  await p.waitForTimeout(80);
  await sh('faults');
  await lv('easy');
  await E(() => {
    const S = window.__sim;
    S.goto('battery-volt');
    S.flushCoach();
    S.completeAction();
    S.flushCoach();
  });
  await sh('easy_step');
  await lv('hard');
  await E(() => {
    const S = window.__sim;
    S.goto('battery-volt');
    S.flushCoach();
    S.completeAction();
    S.flushCoach();
    S.action().locked = false;
    S.action().refresh();
  });
  await p.waitForTimeout(50);
  await sh('hard_step');
  if (errors.length) fail(`[v3 shots ${tag}] errors: ${[...new Set(errors)].slice(0, 4).join(' | ')}`);
  log(`  ok v3 screens captured (${tag})`);
  await ctx.close();
}

await area('screens', async () => {
  await v3Shots({ width: 1280, height: 800 }, 'desk');
  await v3Shots({ width: 390, height: 844 }, 'mob');
});
