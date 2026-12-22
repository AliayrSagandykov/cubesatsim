// Free build: prerequisites, any valid order, clean power-on, diagnosis of three deliberate faults.
import { area, log, fail, open, shot } from './lib.mjs';

async function sandboxTests() {
  const { ctx, page: p, errors } = await open('ru', { width: 1280, height: 800 });
  const S = (fn, a) => p.evaluate(fn, a);
  await S(() => {
    localStorage.clear();
    window.__sim.startSandbox();
    window.__sim.flushCoach();
    window.__sim.eng.sbxReset();
  });
  await shot(p, 'v2_sandbox_bench');
  // (c) prerequisite violation is refused with a reason
  const r = await S(() => window.__sim.sbxStart('battery-pack'));
  if (r.ok || !r.reason) fail('sandbox: prerequisite violation not refused');
  else log('  ok prerequisite refused: «' + r.reason + '»');
  const finish = async (id, wrong) => {
    const res = await S((id) => window.__sim.sbxStart(id), id);
    if (!res.ok) {
      fail('sandbox: could not start ' + id + ' — ' + res.reason);
      return;
    }
    for (let g = 0; g < 30; g++) {
      const done = await S(() => !window.__sim.state.sbxTask);
      if (done) break;
      if (wrong) {
        const used = await S(() => window.__sim.answer(false));
        if (used) {
          wrong = null;
          await p.waitForTimeout(1200);
          continue;
        }
      }
      await S(() => window.__sim.completeAction());
      await p.waitForTimeout(20);
    }
  };
  // a shuffled valid order: repeatedly take a random task whose prerequisites are done
  const order = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let g = 0; g < 60; g++) {
    const tasks = await S(() => window.__sim.sbxTasks());
    const avail = tasks.filter((x) => !x.done && x.can);
    if (!avail.length) break;
    const pick = avail[Math.floor(rnd() * avail.length)].id;
    order.push(pick);
    await finish(pick);
  }
  let left = await S(() =>
    window.__sim
      .sbxTasks()
      .filter((x) => !x.done)
      .map((x) => x.id),
  );
  if (left.length) fail('sandbox: tasks left after shuffled run: ' + left.join(','));
  else log('  ok shuffled valid order completed: ' + order.slice(0, 6).join(' → ') + ' …');
  let d = await S(() => window.__sim.sbxPower());
  if (d.status !== 'ok') fail('sandbox (a): expected clean power-on, got ' + JSON.stringify(d));
  else log('  ok (a) clean build → normal power-on');
  await p.waitForTimeout(400);
  await shot(p, 'v2_sandbox_poweron');
  // (b) three deliberate faults → the diagnosis lists exactly those three
  await finish('solder-reg', true); // regulator reversed
  await finish('solder-board2', true); // microSD on top
  // cells: re-insert with one cell reversed via the real action
  await S(() => {
    window.__sim.sbxStart('battery-cells');
    const a = window.__sim.action();
    a.sel = 0;
    a.flipState[a.d.cells[0]] = !a.flipState[a.d.cells[0]];
    const need = window.__sim.config.pack.cells[a.d.cells[1]].spring === 'bottom';
    a.flipState[a.d.cells[0]] = !need;
    a.sel = 0;
    a.insertSlot(1, 'rev');
    window.__sim.eng.sbxFault('cellRev', [['pose', a.d.cells[1], 'rev']], a.d.cells[1]);
  });
  for (let g = 0; g < 10; g++) {
    if (await S(() => !window.__sim.state.sbxTask)) break;
    await S(() => window.__sim.completeAction());
  }
  d = await S(() => window.__sim.sbxPower());
  const want = ['regRev', 'sdTop', 'cellRev'].sort().join();
  if (d.status !== 'faults' || [...d.faults].sort().join() !== want)
    fail('sandbox (b): diagnosis ' + JSON.stringify(d));
  else log('  ok (b) diagnosis lists exactly: ' + d.faults.join(', '));
  await p.waitForTimeout(500);
  await S(() => window.__sim.renderOnce());
  await shot(p, 'v2_sandbox_diagnosis');
  const hist = await S(() => window.__sim.coach.history.slice(-1)[0]);
  log('  coach: «' + hist.slice(0, 160) + '…»');
  if (errors.length) fail('[sandbox] console errors: ' + [...new Set(errors)].slice(0, 5).join(' | '));
  await ctx.close();
}

await area('sandbox', async () => {
  await sandboxTests();
});
