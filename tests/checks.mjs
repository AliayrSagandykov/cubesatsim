// Understanding checks, chapter gates, locked Next, anti-spam, bring-up tests, the flight finale.
import { area, log, fail, open, st, shot } from './lib.mjs';

async function v3Checks() {
  const { ctx, page: p, errors } = await open('ru', { width: 1280, height: 800 }, '&level=medium');
  const E = (f, a) => p.evaluate(f, a);
  // Next locked until the understanding check is answered
  await E(() => {
    const S = window.__sim;
    S.goto('solder-reg');
    S.flushCoach();
    while (S.action() && S.action().d.type !== 'check') S.completeAction();
    S.flushCoach();
  });
  await p.waitForTimeout(200);
  let n = await E(() => ({
    locked: window.__sim.eng.nextLocked,
    cls: document.getElementById('btnNext').className,
    idx: window.__sim.state.stepIdx,
  }));
  if (!n.locked || !n.cls.includes('locked')) fail('v3: Next not locked before the check is answered');
  else log('  ok Next locked (bottom-right) while the check is open');
  await p.click('#btnNext', { force: true });
  await p.waitForTimeout(150);
  const after = await E(() => ({
    idx: window.__sim.state.stepIdx,
    beat: window.__sim.beat(),
    inert: !!document.getElementById('btnNext').closest('[inert]'),
  }));
  if (after.idx !== n.idx || after.beat !== 'ask' || !after.inert)
    fail('v7: Next must lie dimmed under the open question: ' + JSON.stringify(after));
  else log('  ok Next lies under the scrim of the question');
  // at work a tap on the locked Next explains what is left
  await E(() => {
    const S = window.__sim;
    S.goto('solder-board3');
    S.flushCoach();
  });
  await p.waitForTimeout(100);
  await p.click('#btnNext', { force: true }); // aria-disabled while locked
  await p.waitForTimeout(100);
  const why = await E(() => window.__sim.coach.text);
  if (!/Сначала/.test(why)) fail('v3: locked Next tap should explain: ' + why);
  else log('  ok locked Next tap → coach: «' + why + '»');
  const box = await p.locator('#btnNext').boundingBox();
  if (box.x + box.width < 1280 - 40 || box.y + box.height < 800 - 40)
    fail('v3: Next is not in the bottom-right corner');
  else log(`  ok Next at ${Math.round(box.x)},${Math.round(box.y)} ${Math.round(box.width)}×${Math.round(box.height)}`);
  await E(() => {
    const S = window.__sim;
    S.eng.askedQs = new Set(); // both questions of an idea were asked above: a used-up pool may repeat one
    S.goto('solder-reg');
    S.flushCoach();
    while (S.action() && S.action().d.type !== 'check') S.completeAction();
    S.flushCoach();
  });
  const inCard = await E(() => !!document.querySelector('#cardBody #btnNext'));
  if (inCard) fail('v3: Next is still inside the card');
  // wrong answer → explanation (gate) → a different question on the same idea
  await p.waitForTimeout(200);
  await E(() => window.__sim.flushCoach());
  const q1 = await E(() => window.__sim.action().q.key);
  await E(() => {
    const a = window.__sim.action();
    a.locked = false;
    a.pick(a.order.findIndex((x) => !x.ok));
  });
  await p.waitForTimeout(200);
  const gate = await E(() => window.__sim.coach);
  if (!gate.blocking) fail('v3: wrong answer did not gate');
  else log('  ok wrong answer → calm explanation behind «Понял»');
  await shot(p, 'v3_smoke_wrong');
  await E(() => window.__sim.flushCoach());
  await p.waitForTimeout(400);
  const q2 = await E(() => window.__sim.action().q.key);
  if (q2 === q1 || q2.split('.')[1] !== q1.split('.')[1]) fail(`v3: follow-up question ${q1} → ${q2}`);
  else log(`  ok follow-up is a different question on the same idea: ${q1} → ${q2}`);
  await E(() => {
    const S = window.__sim;
    let g = 0;
    while (!S.state.stepDone && g++ < 6) S.answer(true);
    S.flushCoach();
  });
  await p.waitForTimeout(150);
  n = await E(() => ({ locked: window.__sim.eng.nextLocked, cls: document.getElementById('btnNext').className }));
  if (n.locked || n.cls.includes('locked')) fail('v3: Next still locked after the check');
  else log('  ok Next unlocks after the right answer');
  // chapter gate blocks the next chapter
  await E(() => {
    const S = window.__sim;
    S.goto('test-radio');
    S.flushCoach();
    while (S.action() && !S.action().d.recap) {
      const a = S.action();
      if (a.d.type === 'check' || a.d.type === 'packet') S.answer(true);
      else S.completeAction();
      S.flushCoach();
    }
  });
  const g1 = await E(() => ({
    gate: !!window.__sim.action()?.d.recap,
    done: window.__sim.state.stepDone,
    locked: window.__sim.eng.nextLocked,
    n: window.__sim.action()?.queue.length,
  }));
  if (!g1.gate || g1.done || !g1.locked)
    fail('v3: chapter gate missing at the end of the chapter ' + JSON.stringify(g1));
  else log(`  ok chapter gate (${g1.n} questions on medium) blocks the next chapter`);
  await E(() => {
    const S = window.__sim;
    let g = 0;
    while (!S.state.stepDone && g++ < 8) {
      S.answer(true);
      S.flushCoach();
    }
  });
  const g2 = await E(() => ({ done: window.__sim.state.stepDone, gates: window.__sim.state.guided.gates }));
  if (!g2.done || !g2.gates.includes('solder')) fail('v3: gate did not open the next chapter');
  else log('  ok gate passed → next chapter open');
  // anti-spam: three wrong answers within 10 s
  await E(() => {
    const S = window.__sim;
    S.goto('battery-out');
    S.flushCoach();
    while (S.action() && S.action().d.type !== 'check') S.completeAction();
    S.flushCoach();
  });
  await E(() => {
    const S = window.__sim;
    for (let i = 0; i < 3; i++) {
      const a = S.action();
      a.locked = false;
      S.eng.coach.flush();
      a.pick(a.order.findIndex((x) => !x.ok));
    }
  });
  await p.waitForTimeout(200);
  const sp = await E(() => ({ c: window.__sim.coach, n: window.__sim.eng.spamCount || 0 }));
  if (!sp.n || !sp.c.history.some((h) => h.includes('Давай не наугад'))) fail('v3: anti-spam did not trigger');
  else log('  ok anti-spam: «' + sp.c.history.find((h) => h.includes('Давай не наугад')) + '» (unskippable replay)');
  await shot(p, 'v3_smoke_antispam');
  // bring-up tests: real interactions
  await E(() => {
    const S = window.__sim;
    S.goto('test-sensors');
    S.flushCoach();
  });
  const sens = await E(() => {
    const a = window.__sim.action();
    const b0 = a.vals().bh;
    a.S.hand = true;
    const b1 = a.vals().bh;
    const p0 = a.vals().bmp;
    a.S.alt = 1500;
    return { b0, b1, p0, p1: a.vals().bmp };
  });
  if (sens.b0 === sens.b1 || sens.p0 === sens.p1) fail('v3: sensor playground read-outs do not react');
  else log(`  ok sensors react: light ${sens.b0} → ${sens.b1}, pressure ${sens.p0} → ${sens.p1}`);
  const wrongMatch = await E(() => {
    const a = window.__sim.action();
    return a.choose('bh', 'gps');
  });
  if (wrongMatch !== false) fail('v3: wrong sensor match accepted');
  await E(() => {
    const S = window.__sim;
    S.flushCoach();
    for (let i = 0; i < 6; i++) S.answer();
  });
  if ((await st(p)).actionIdx < 1) fail('v3: sensors not all matched');
  else log('  ok all six read-outs matched to sensors');
  await E(() => {
    const S = window.__sim;
    S.goto('test-functional');
    S.flushCoach();
    S.action().run();
    S.flushCoach();
  });
  const f1 = await E(() => window.__sim.action().status || window.__sim.eng.actions[0].status);
  if (!f1 || f1.sd !== true || f1.lora !== true || f1.bmp !== false)
    fail('v3: serial monitor before Board 3 jumpers ' + JSON.stringify(f1));
  else log('  ok serial monitor: microSD/LoRa OK, sensors NO ANSWER before the Board 3 jumpers');
  await p.waitForTimeout(200);
  await E(() => {
    const S = window.__sim;
    let g = 0;
    while (S.action() && S.action().d.id !== 'run2' && g++ < 5) S.completeAction();
    S.action().run();
    S.flushCoach();
  });
  await p.waitForTimeout(300);
  const f2 = await E(() => window.__sim.eng.actions[2].status);
  if (!f2 || !Object.values(f2).every(Boolean)) fail('v3: serial monitor after jumpers ' + JSON.stringify(f2));
  else log('  ok serial monitor: every module OK once the jumpers are connected');
  await E(() => {
    const S = window.__sim;
    S.goto('wrap-flight');
    S.flushCoach();
    S.action().launch();
  });
  await p.waitForTimeout(800);
  await E(() => window.__sim.flushCoach());
  const fl = await E(() => {
    const a = window.__sim.action();
    return { t: a.t, pk: a.packets?.length, alt: a.F.maxAlt, done: a.doneFlag };
  });
  if (!(fl.done || fl.pk > 0)) fail('v3: flight did not run ' + JSON.stringify(fl));
  else log(`  ok flight finale ran (simulated, max ${fl.alt} m, packets arrive)`);
  if (errors.length) fail('[v3] console errors: ' + [...new Set(errors)].slice(0, 6).join(' | '));
  await ctx.close();
}

await area('checks', async () => {
  await v3Checks();
});
