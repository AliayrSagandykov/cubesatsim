// Every question of every step, answered wrong until its pool is used up and then right: at five window sizes every
// button is on the screen and on top, all answers are visible, the explanation and «Понял» stand in the same window.
import { area, args, fail, log, open } from './lib.mjs';
import { installReach } from './reach.mjs';

const SIZES = (args.vps || '1470x800,1280x680,1024x600,390x844,844x390').split(',');
let checks = 0;
const seen = new Set();
async function look(p, tag) {
  for (const v of SIZES) {
    const [width, height] = v.split('x').map(Number);
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(20);
    const r = await p.evaluate(() => {
      const S = window.__sim;
      S.eng.ui.layout(true);
      const bad = window.__reach.problems();
      const P = document.getElementById('askPop');
      const pr = P.getBoundingClientRect();
      const ans = [...P.querySelectorAll('.qz-btn')];
      const mid = P.querySelector('.ak-mid').getBoundingClientRect();
      const cut = ans.filter((b) => {
        const r = b.getBoundingClientRect();
        return r.top < mid.top - 1 || r.bottom > mid.bottom + 1;
      }).length;
      const clip = ans.filter((b) => b.scrollWidth > b.clientWidth + 2 || b.scrollHeight > b.clientHeight + 2).length;
      const gate = P.classList.contains('miss');
      const ok = P.querySelector('.ak-ok');
      const why = P.querySelector('.ak-why');
      if (window.__reach.seen(document.getElementById('coach')))
        bad.push('the coach bubble is shown beside the question');
      if (pr.left < 0 || pr.top < 0 || pr.right > innerWidth || pr.bottom > innerHeight)
        bad.push('the window leaves the screen');
      if (gate && (!window.__reach.seen(ok) || !why.textContent.trim())) bad.push('no explanation or no yellow button');
      if (gate && document.activeElement !== ok) bad.push('the yellow button is not focused');
      return {
        bad,
        cut,
        clip,
        gate,
        scroll: P.querySelector('.ak-mid').scrollHeight > mid.height + 2,
        font: parseFloat(getComputedStyle(ans[0] || P).fontSize),
      };
    });
    checks++;
    if (r.cut && v !== '844x390') r.bad.push(`${r.cut} answer(s) need scrolling`);
    if (r.clip) r.bad.push(`${r.clip} answer(s) clipped`);
    if (r.font < 10) r.bad.push('answers smaller than 10 px');
    for (const x of r.bad) fail(`${tag} ${v}: ${x}`);
  }
}
async function run(lang, level) {
  const { ctx, page: p, errors } = await open(lang, { width: 1280, height: 800 }, '&level=' + level);
  await installReach(p);
  await p.evaluate(() => window.__sim.startGuided(true));
  const steps = await p.evaluate(() => window.__sim.steps.map((s) => s.id));
  for (const id of steps) {
    if (
      !(await p.evaluate(
        (id) => (window.__sim.goto(id), window.__sim.flushCoach(), window.__sim.state.stepId === id),
        id,
      ))
    )
      continue;
    for (let g = 0; g < 60; g++) {
      const a = await p.evaluate(() => {
        const S = window.__sim;
        if (S.state.stepDone) return null;
        const a = S.action();
        if (S.beat() !== 'ask') {
          S.completeAction();
          S.flushCoach();
          return { other: true };
        }
        S.eng.ui.renderCard();
        return { type: a.d.type, key: a.q ? a.q.key : 'rule ' + a.rules[a.i], k: a.k };
      });
      if (!a) break;
      if (a.other) continue;
      const tag = `${lang} ${level} ${id} ${a.key}`;
      const fresh = !seen.has(lang + level + a.key);
      seen.add(lang + level + a.key);
      if (a.type === 'safety') {
        if (fresh) await look(p, tag);
        await p.keyboard.press('Enter');
        await p.waitForTimeout(15);
        continue;
      }
      if (fresh) await look(p, tag);
      const go = (right) =>
        p.evaluate((right) => {
          const a = window.__sim.action();
          document.querySelectorAll('#askQ .qz-btn')[a.order.findIndex((x) => !!x.ok === right)].click();
        }, right);
      if (fresh) {
        await go(false);
        await p.waitForTimeout(20);
        await look(p, tag + ' (wrong)');
        for (let n = 0; n < 3; n++) {
          if (!(await p.evaluate(() => document.getElementById('askPop').classList.contains('miss')))) break;
          await p.keyboard.press('Enter'); // the focused yellow button
          await p.waitForTimeout(20);
        }
        const st = await p.evaluate(() => ({
          beat: window.__sim.beat(),
          miss: document.getElementById('askPop').classList.contains('miss'),
          key: window.__sim.action()?.q?.key,
        }));
        if (st.beat !== 'ask' || st.miss)
          fail(`${tag}: «Понял» does not lead to the next question (${JSON.stringify(st)})`);
      } else {
        await go(true);
        await p.waitForTimeout(20);
      }
    }
  }
  if (errors.length) fail(`${lang} ${level} console: ` + [...new Set(errors)].slice(0, 3).join(' | '));
  await ctx.close();
}
await area('quiz', async () => {
  for (const level of ['easy', 'medium', 'hard']) await Promise.all(['ru', 'kk'].map((l) => run(l, level)));
  log(`  ${seen.size} questions and rules (level × language), ${checks} windows checked`);
});
