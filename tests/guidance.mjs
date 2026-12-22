// One call to action at a time: spotlight, pointer hand, idle hints, pop-ups.
import { area, log, fail, open, tool } from './lib.mjs';

async function guidanceTests() {
  const { ctx, page: p, errors } = await open('ru', { width: 1280, height: 720 }, '&level=medium');
  const E = (f, a) => p.evaluate(f, a);
  // the right step card is gone; no paragraph text column
  const card = await E(() => {
    const c = document.getElementById('card');
    return c && c.offsetParent !== null && getComputedStyle(c).display !== 'none';
  });
  if (card) fail('guidance: the right step card is still visible');
  else log('  ok right step card removed');
  // every say beat with a focus frames it inside the free rect and dims the rest
  await E(() => {
    const S = window.__sim;
    S.eng.state.heard = {};
    S.goto('solder-board2');
  });
  await p.waitForTimeout(100);
  let r = await E(() => ({
    beat: window.__sim.beat(),
    rep: window.__sim.layoutReport(),
    spot: getComputedStyle(document.getElementById('spot')).opacity,
    vn: document.getElementById('coach').classList.contains('vn'),
  }));
  if (r.beat !== 'say' || !r.vn || +r.spot < 0.5 || !r.rep.focus)
    fail('guidance: say beat not in visual-novel mode ' + JSON.stringify({ beat: r.beat, vn: r.vn, spot: r.spot }));
  else
    log(
      `  ok say beat: visual-novel dialogue, spotlight on, focus share ${r.rep.focusShare.toFixed(2)} of the free rect`,
    );
  // tap anywhere on the stage continues
  for (let k = 0; k < 8 && (await E(() => window.__sim.beat())) === 'say'; k++) {
    await p.mouse.click(700, 250);
    await p.waitForTimeout(80);
  }
  r = await E(() => window.__sim.beat());
  if (r !== 'do') fail('guidance: tap on the stage did not continue the say beat (' + r + ')');
  else log('  ok tap on the stage → do beat');
  // one call to action: tool missing → only the tool is highlighted; tool in hand → the target
  let n = 0,
    bad = 0;
  for (const id of ['solder-board3', 'solder-power', 'battery-bms', 'frame-holders', 'bottom-melt', 'case-top']) {
    await E((id) => {
      const S = window.__sim;
      S.goto(id);
      S.flushCoach();
      S.tool('hand');
    }, id);
    for (let k = 0; k < 6; k++) {
      await E(() => window.__sim.eng.ui.updateNext(true));
      await p.waitForTimeout(30);
      const c = await E(() => {
        const S = window.__sim;
        S.renderOnce();
        const cta = S.cta();
        return {
          cta,
          nudged: document.querySelectorAll('.tool.nudge').length,
          wait: document.getElementById('labels').classList.contains('wait'),
          type: S.action()?.d.type,
        };
      });
      if (c.cta) {
        n++;
        if (c.cta.kind === 'tool' && (c.nudged !== 1 || !c.wait)) bad++;
        if (c.cta.kind !== 'tool' && (c.nudged !== 0 || c.wait)) bad++;
      }
      const done = await E(() => {
        const S = window.__sim;
        if (S.state.stepDone) return true;
        const c = S.cta();
        if (c && c.kind === 'tool') S.tool(c.tool);
        else S.completeAction();
        S.flushCoach();
        return false;
      });
      if (done) break;
    }
  }
  if (bad) fail(`guidance: ${bad}/${n} moments had more or less than one call to action`);
  else log(`  ok exactly one call to action in ${n} checked moments (tool OR target)`);
  // pointer coach gestures by action type
  const G = {};
  for (const [id, want] of [
    ['solder-board3', 'drag'],
    ['battery-volt', 'pin'],
    ['bottom-melt', 'hold'],
    ['case-jumpers', 'pin'],
  ]) {
    const g = await E((id) => {
      const S = window.__sim;
      S.goto(id);
      S.flushCoach();
      S.renderOnce();
      const c = S.cta();
      if (c?.kind === 'tool') {
        S.tool(c.tool);
        S.renderOnce();
      }
      return S.cta()?.gesture;
    }, id);
    G[id] = g;
    if (g !== want) fail(`guidance: ${id} pointer gesture ${g}, want ${want}`);
  }
  log(
    '  ok pointer coach gestures: ' +
      Object.entries(G)
        .map(([k, v]) => k + '→' + v)
        .join(', '),
  );
  // idle 5 s → pointer demo; 12 s → hint with lean-in pose
  await E(() => {
    const S = window.__sim;
    S.goto('frame-rods');
    S.flushCoach();
    S.eng.idleStage = 0;
  });
  await p.waitForTimeout(5600);
  await E(() => {
    window.__sim.renderOnce();
    window.__sim.eng.idleCheck();
  });
  const ptr = await E(() => document.getElementById('ptr').className);
  if (!/g-/.test(ptr)) fail('guidance: no pointer demo after 5 s idle (' + ptr + ')');
  else log('  ok 5 s idle → pointer demo (' + ptr + ')');
  await p.waitForTimeout(6800);
  await E(() => window.__sim.eng.idleCheck());
  const pose = await E(() => ({ pose: document.getElementById('coach').dataset.pose, t: window.__sim.coach.text }));
  if (pose.pose !== 'thinking') fail('guidance: no hint after 12 s idle ' + JSON.stringify(pose));
  else log('  ok 12 s idle → the coach leans in: «' + pose.t.slice(0, 60) + '»');
  // a wrong click → coach reaction
  await E(() => {
    const S = window.__sim;
    S.goto('solder-power');
    S.flushCoach();
    S.completeAction();
    S.completeAction();
    S.flushCoach();
  });
  await E(() => window.__sim.renderOnce());
  const before = await E(() => window.__sim.eng.coach.history.length);
  const mk = (await E(() => window.__sim.markers())).filter((m) => m.id.startsWith('a:'));
  const w0 = mk.find((m) => m.id === 'a:w0'),
    dg = mk.find((m) => m.id === 'a:d:b1_GND');
  if (w0 && dg) {
    await p.mouse.click(w0.x, w0.y);
    await p.mouse.click(dg.x, dg.y);
    await p.waitForTimeout(100);
  }
  const after = await E(() => ({
    n: window.__sim.eng.coach.history.length,
    mood: document.getElementById('coach').dataset.mood,
  }));
  if (!(after.n > before) || after.mood !== 'concerned')
    fail('guidance: wrong click without coach reaction ' + JSON.stringify(after));
  else log('  ok wrong click → worried coach explains');
  // questions are modal pop-ups (stage not clickable)
  await E(() => {
    const S = window.__sim;
    S.goto('solder-reg');
    S.flushCoach();
    while (S.action().d.type !== 'check') S.completeAction();
    S.flushCoach();
  });
  await p.waitForTimeout(100);
  const q = await E(() => {
    const el = document.elementFromPoint(window.__sim.freeRect().x + 10, window.__sim.freeRect().y + 10);
    return { pop: !document.getElementById('askPop').classList.contains('hidden'), top: el?.id || el?.className };
  });
  if (!q.pop || q.top !== 'shield') fail('guidance: question is not a modal pop-up ' + JSON.stringify(q));
  else log('  ok question = modal pop-up, the stage under it is shielded');
  if (errors.length) fail('[guidance] errors: ' + [...new Set(errors)].slice(0, 4).join(' | '));
  await ctx.close();
}

await area('guidance', async () => {
  await guidanceTests();
});
