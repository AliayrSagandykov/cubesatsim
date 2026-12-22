// Windows on top of each other: the pause menu lies above everything of the game in every state and nothing below it
// reacts; Escape again gives back exactly the same state. Then a monkey: seeded random keys and clicks, checked after each.
//   --seed=7   --inputs=400   --step=solder-reg   --vps=390x844  [--live]     replay one monkey run
import { area, args, fail, log, open, viewports } from './lib.mjs';
import { STATES, drive, installReach, live, now } from './reach.mjs';

const size = (v) => {
  const [width, height] = v.split('x').map(Number);
  return { width, height };
};
async function states(v) {
  const { ctx, page: p, errors } = await open('ru', size(v), '&level=medium');
  await installReach(p);
  await p.evaluate(() => window.__sim.startGuided(true));
  let n = 0;
  for (const [name, s] of Object.entries(STATES)) {
    const bad = (m) => fail(`${v} ${name}: ${m}`);
    try {
      await s.go(p);
    } catch (e) {
      bad(e.message.split('\n')[0]);
      continue;
    }
    await p.waitForTimeout(120);
    for (const x of await p.evaluate(() => window.__reach.problems())) bad(x);
    if (s.closes) {
      const a = await now(p);
      await p.keyboard.press('Escape');
      await p.waitForTimeout(60);
      const b = await now(p);
      if (b.paused || (b.top === a.top && b.inspect === a.inspect)) bad('Escape should close it and not pause yet');
    }
    await p.waitForTimeout(150);
    const before = await now(p);
    await p.keyboard.press('Escape');
    const t0 = await now(p);
    if (!t0.paused || t0.top !== 'pause') bad(`Escape: paused ${t0.paused}, on top: ${t0.top}`);
    for (const x of await p.evaluate(() => window.__reach.problems())) bad('paused: ' + x);
    // every button of the game that was there: a click at its place must not reach it (the pause panel is kept free)
    const got = await p.evaluate(() => {
      const hits = [];
      for (const b of document.querySelectorAll('#app button')) {
        if (b.closest('#pauseOv') || !window.__reach.seen(b)) continue;
        const r = b.getBoundingClientRect();
        const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (at && b.contains(at)) hits.push(window.__reach.name(b));
      }
      const c = document.elementFromPoint(3, innerHeight / 2);
      if (!c?.closest('#pauseOv, #shield')) hits.push('the stage');
      return hits;
    });
    if (got.length) bad('reacts under the pause menu: ' + got.slice(0, 3));
    for (const k of ['h', '1', '2', 'ArrowRight', 'ArrowLeft', 'f', '?', 'i']) await p.keyboard.press(k);
    await p.waitForTimeout(700); // time that must not pass in the game
    const t1 = await now(p);
    for (const k of ['beat', 'step', 'action', 'coach', 'progress', 'tool', 'top'])
      if (t1[k] !== t0[k]) bad(`changed during the pause: ${k} «${t0[k]}» → «${t1[k]}»`);
    await p.keyboard.press('Escape');
    const after = await now(p);
    if (after.paused) bad('Escape does not resume');
    for (const k of ['beat', 'step', 'action', 'mode', 'tool', 'inspect'])
      if (after[k] !== before[k]) bad(`not as before: ${k} «${before[k]}» → «${after[k]}»`);
    if (name !== 'time-skip' && name !== 'title card' && after.texts !== before.texts)
      bad(`texts changed: «${before.texts.slice(0, 80)}» → «${after.texts.slice(0, 80)}»`);
    if (name === 'time-skip')
      await p.evaluate(() => ((window.__sim.eng.fastText = true), window.__sim.completeAction()));
    n++;
  }
  if (errors.length) fail(`${v} console: ` + [...new Set(errors)].slice(0, 3).join(' | '));
  log(`  ${v}: ${n} states`);
  await ctx.close();
}

const rng = (seed) => () => {
  seed = (seed * 48271) % 2147483647;
  return (seed - 1) / 2147483646;
};
// what is still moving when the pause comes: typing, the time-skip, the end of an action
async function frozen() {
  const { ctx, page: p } = await open('ru', size('1024x600'), '&level=medium');
  await installReach(p);
  await p.evaluate(() => window.__sim.startGuided(true));
  await live(p);
  await p.evaluate(() => window.__sim.goto('solder-board3'));
  await p.waitForTimeout(250);
  await p.keyboard.press('Escape');
  const a = await now(p);
  await p.waitForTimeout(900);
  const b = await now(p);
  const full = await p.evaluate(() => window.__sim.eng.coach.cur.full.length);
  if (a.coach !== b.coach || a.coach.length >= full)
    fail(`typing goes on in the pause or was not caught: ${a.coach.length} → ${b.coach.length} of ${full}`);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  if ((await now(p)).coach.length <= a.coach.length) fail('typing does not go on after the pause');
  // the delayed end of an action waits for the end of the pause
  await drive(p, 'solder-board3', 'do', 'solder');
  await p.evaluate(() => {
    const act = window.__sim.action();
    for (let k = 0; k < act.list.length; k++) act.setJ(k, 'good');
    act.checkDone();
  });
  await p.keyboard.press('Escape');
  const n = (await now(p)).action;
  await p.waitForTimeout(900);
  if ((await now(p)).action !== n) fail('an action ended during the pause');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(700);
  if ((await now(p)).action === n) fail('the action did not end after the pause');
  log('  pause freezes typing and delayed ends of actions');
  await ctx.close();
}
async function monkey(v, step, seed, inputs, isLive) {
  const { ctx, page: p, errors } = await open('ru', size(v), '&level=medium');
  await installReach(p);
  const R = rng(seed);
  await drive(p, step, 'do');
  if (isLive) await live(p);
  const list = [];
  const keys = [
    'Escape',
    'p',
    'Enter',
    'Space',
    'h',
    'ArrowLeft',
    'ArrowRight',
    '1',
    '2',
    '3',
    '4',
    '?',
    'i',
    'f',
    'Tab',
  ];
  let stuck = 0;
  for (let i = 0; i < inputs; i++) {
    const r = R();
    let act;
    if (r < 0.45) {
      act = 'key ' + keys[Math.floor(R() * keys.length)];
      await p.keyboard.press(act.slice(4));
    } else if (r < 0.85) {
      const k = R();
      const b = await p.evaluate((k) => {
        const B = window.__reach.buttons().filter((x) => x.id !== 'setReset');
        if (!B.length) return null;
        const b = B[Math.floor(k * B.length)];
        b.scrollIntoView({ block: 'nearest' });
        const q = b.getBoundingClientRect();
        return { n: window.__reach.name(b), x: q.left + q.width / 2, y: q.top + q.height / 2 };
      }, k);
      if (!b) continue;
      act = 'button ' + b.n;
      await p.mouse.click(b.x, b.y);
    } else {
      const m =
        R() < 0.6
          ? await p.evaluate(
              () => (
                window.__sim.renderOnce(),
                window.__sim
                  .markers()
                  .filter((x) => !x.done)
                  .map((x) => [x.x, x.y])
              ),
            )
          : [];
      const at = m.length ? m[Math.floor(R() * m.length)] : [R() * size(v).width, R() * size(v).height];
      act = `stage ${Math.round(at[0])},${Math.round(at[1])}`;
      await p.mouse.click(at[0], at[1]);
    }
    list.push(act);
    await p.waitForTimeout(25);
    const s = await p.evaluate(
      () => (
        window.__sim.renderOnce(),
        {
          bad: window.__reach.problems(),
          way: window.__reach.wayForward(),
          at: `${window.__sim.state.stepId}/${window.__sim.beat()}/${window.__sim.eng.ui.top}`,
        }
      ),
    );
    // "no way forward" must last: a flight or a tween may be finishing
    stuck = s.way ? 0 : stuck + 1;
    let msg = s.bad[0] || (errors.length ? 'console: ' + errors[0] : '');
    if (!msg && stuck) {
      await p.waitForTimeout(900);
      const again = await p.evaluate(() => (window.__sim.renderOnce(), window.__reach.wayForward()));
      if (!again) msg = 'no way forward';
      else stuck = 0;
    }
    if (msg) {
      fail(
        `${v} monkey seed ${seed} step ${step} input ${i + 1} [${s.at}]: ${msg}\n    last inputs: ${list.slice(-8).join(' · ')}`,
      );
      break;
    }
  }
  log(`  ${v}: monkey ${step} seed ${seed}: ${list.length} inputs${isLive ? ', live' : ''}`);
  await ctx.close();
}

await area('layers', async () => {
  const V = viewports('1470x800,1024x600,390x844');
  if (!args.seed) await Promise.all(V.map(states));
  if (!args.seed) await frozen();
  if (args.states) return;
  const N = +(args.inputs || 400);
  const steps = args.step ? [args.step] : ['solder-header', 'battery-volt', 'test-sensors'];
  await Promise.all(
    V.map(async (v, i) => {
      for (const [k, s] of steps.entries())
        await monkey(v, s, +(args.seed || 100 * (i + 1) + k + 1), Math.ceil(N / steps.length), args.live || k === 1);
    }),
  );
});
