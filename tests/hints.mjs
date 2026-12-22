// The Hint button on every action of every step, on the three levels of difficulty: three presses give three different
// texts made from the action's own data; the hand stands on a visible place inside the picture; the action is not done
// by the hint; after progress the level starts again.   --one=ru,medium,844,390 [--step=…] one run   --shots writes the contact pictures to shots/v7_hints/
import { area, args, fail, log, open, outDir, pictures } from './lib.mjs';
import { installReach } from './reach.mjs';

const OLD = /карточку справа|Посмотри на жёлтую цель|Оң жақтағы карточка|yellow target — that/;
const RAW = /\{[a-z]\}|undefined|null|NaN|hint\.|\bn\.[a-z]/;
const PICS = ['solder', 'place', 'route', 'screw', 'pick', 'adjust', 'connect', 'check', 'insertCell', 'dial'];
let actions = 0;
let lines = 0;
async function run(lang, level, vp) {
  const { ctx, page: p, errors } = await open(lang, vp, '&level=' + level);
  await installReach(p);
  await p.evaluate(() => window.__sim.startGuided(true));
  const steps = await p.evaluate(() => window.__sim.steps.map((s) => s.id));
  const kinds = new Set();
  const read = () =>
    p.evaluate(() => {
      const S = window.__sim;
      S.renderOnce();
      S.eng.ui.updateNext(true);
      const ask = S.beat() === 'ask';
      const c = S.eng.coach.cur;
      const ptr = document.getElementById('ptr');
      const F = S.freeRect();
      const w = S.eng.ui._ptAt;
      const q = w && S.eng.hintPoint(w.at);
      const r = { x: parseFloat(ptr.style.left), y: parseFloat(ptr.style.top) };
      return {
        text: ask
          ? document.querySelector('#askPop .ak-say').textContent
          : c?.items.length > 1
            ? c.items.map((x) => x.text).join(' ¦ ')
            : c?.full || '',
        n: c?.items.length || 0,
        on: !ptr.classList.contains('hidden'),
        at: r,
        target: q && { x: q.x, y: q.y },
        marker: w?.at.id != null,
        inFree: r.x >= F.x - 3 && r.x <= F.x + F.w + 3 && r.y >= F.y - 3 && r.y <= F.y + F.h + 3,
        inside: r.x >= 0 && r.y >= 0 && r.x <= innerWidth && r.y <= innerHeight,
        cover:
          w?.at.id != null && q
            ? document.elementFromPoint(q.x, q.y)?.closest('#gl')
              ? ''
              : document.elementFromPoint(q.x, q.y)?.closest('[id]')?.id || 'nothing'
            : '',
        done: S.state.stepDone,
        action: S.state.actionIdx,
        progress: JSON.stringify(S.action()?.checklist?.()),
        level: S.eng.hintLevel,
        dots: +(document.querySelector(ask ? '#askPop .ak-hint' : '#coach .c-hint').dataset.n || 0),
        nudged: !!document.querySelector('.tool.nudge'),
        focus: document.getElementById('app').dataset.focus || '',
      };
    });
  for (const id of steps) {
    if (args.step && args.step !== id) continue;
    if (
      !(await p.evaluate(
        (id) => (window.__sim.goto(id), window.__sim.flushCoach(), window.__sim.state.stepId === id),
        id,
      ))
    )
      continue;
    for (let g = 0; g < 30; g++) {
      const a = await p.evaluate(() => {
        const S = window.__sim;
        for (let k = 0; k < 20 && S.beat() === 'say'; k++) S.advance();
        S.eng.ui.renderCard();
        S.eng.ui.updateNext(true);
        const a = S.action();
        return S.state.stepDone || !a
          ? null
          : {
              type: a.d.type,
              id: a.d.id,
              i: S.state.actionIdx,
              ask: S.beat() === 'ask',
              progress: JSON.stringify(a.checklist()),
            };
      });
      if (!a) break;
      const tag = `${lang} ${level} ${vp.width} ${id}/${a.id} (${a.type})`;
      const bad = (m) => fail(`${tag}: ${m}`);
      actions++;
      const got = [];
      for (let n = 1; n <= 3; n++) {
        await p.evaluate((ask) => document.querySelector(ask ? '#askPop .ak-hint' : '#coach .c-hint').click(), a.ask);
        await p.waitForTimeout(25);
        const r = await read();
        got.push(r.text);
        if (!r.text || RAW.test(r.text)) bad(`level ${n}: text «${r.text.slice(0, 90)}»`);
        if (OLD.test(r.text)) bad(`level ${n}: an old general line`);
        if (r.level !== n) bad(`press ${n} gives level ${r.level}`);
        if (r.dots !== Math.min(3, n + 1)) bad(`after press ${n} the button shows ${r.dots}`);
        if (r.done || r.action !== a.i || r.progress !== a.progress)
          bad(`level ${n} changed the action: ${a.progress} → ${r.progress}`);
        if (n > 1 && r.cover) bad(`level ${n}: the target lies under #${r.cover}`);
        if (n > 1) {
          if (!r.on || !r.target) bad(`level ${n}: no hand`);
          else if (Math.hypot(r.at.x - r.target.x, r.at.y - r.target.y) > 3)
            bad(`level ${n}: the hand is not at the target`);
          else if (!r.inside || (r.marker && !r.inFree))
            bad(`level ${n}: the hand is outside the picture (${Math.round(r.at.x)},${Math.round(r.at.y)})`);
        }
        if (pictures && lang === 'ru' && level === 'medium' && PICS.includes(a.type) && !kinds.has(a.type + n)) {
          kinds.add(a.type + n);
          await p.waitForTimeout(500);
          await p.screenshot({
            path: `${outDir('v7_hints')}${vp.width}_${a.type}_${n}.jpg`,
            type: 'jpeg',
            quality: 80,
          });
        }
        // the lines of level 3 one by one
        if (n === 3 && r.n > 1)
          for (let i = 1; i <= r.n; i++) {
            const s = await read();
            lines++;
            if (!s.on || !s.target || !s.inside) bad(`level 3, line ${i} of ${r.n}: no hand on a visible place`);
            if (i < r.n) {
              const ok = await p.evaluate(() => {
                const b = document.querySelector('#coach .c-more');
                if (!b.classList.contains('lbl') || !window.__reach.seen(b)) return false;
                window.__sim.eng.coach.cur.typed = 1e4;
                b.click();
                return true;
              });
              if (!ok)
                bad(
                  `level 3, line ${i}: no «Дальше» (${await p.evaluate(() => JSON.stringify([window.__sim.eng.hintLevel, window.__sim.eng.coach.cur.full, document.querySelector('#coach .c-more').className]))})`,
                );
              await p.waitForTimeout(15);
            }
          }
      }
      if (new Set(got).size < 3)
        bad('the three texts are not different: ' + got.map((x) => x.slice(0, 40)).join(' | '));
      // progress: the level starts again
      const after = await p.evaluate(() => {
        const S = window.__sim;
        const e = S.eng;
        if (S.beat() === 'ask') S.answer(true);
        else S.completeAction();
        S.flushCoach();
        for (let k = 0; k < 20 && S.beat() === 'say'; k++) S.advance();
        e.ui.updateNext(true);
        return e.hintLevel || 0;
      });
      if (after) bad(`the level does not start again after progress (${after})`);
    }
  }
  if (errors.length) fail(`${lang} ${level} console: ` + [...new Set(errors)].slice(0, 3).join(' | '));
  await ctx.close();
}
// two mistakes in a row: the hand shows the Hint button; the reminders show level 1 without using up a press
async function help() {
  const { ctx, page: p } = await open('ru', { width: 1280, height: 800 }, '&level=medium');
  await installReach(p);
  const r = await p.evaluate(async () => {
    const S = window.__sim;
    const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
    S.startGuided(true);
    S.goto('solder-board3');
    S.flushCoach();
    await wait(80);
    S.eng.mistake('m.cold');
    await wait(80);
    const one = S.eng.ui._ptAt?.at.sel || '';
    S.eng.mistake('m.cold');
    await wait(120);
    const two = S.eng.ui._ptAt?.at.sel || '';
    S.goto('solder-board3');
    S.flushCoach();
    await wait(80);
    S.eng.lastActivity -= 13;
    S.eng.idleStage = 1;
    S.eng.idleCheck();
    await wait(60);
    return { one, two, idle: S.coach.text || S.eng.coach.cur.full, level: S.eng.hintLevel || 0 };
  });
  if (/hint/.test(r.one) || !/c-hint/.test(r.two))
    fail('the hand must show the Hint button after the second mistake, not the first: ' + JSON.stringify(r));
  if (!/лотке/.test(r.idle) || r.level) fail('the reminder after 12 s: ' + JSON.stringify(r));
  await ctx.close();
}
await area('hints', async () => {
  if (!args.one && !pictures) await help();
  const W = { width: 1280, height: 800 },
    M = { width: 390, height: 844 };
  if (args.one) {
    const [l, v, w, h] = args.one.split(',');
    return run(l, v, { width: +w, height: +h });
  }
  if (pictures) return run('ru', 'medium', { width: 1470, height: 800 });
  await Promise.all([run('ru', 'easy', W), run('ru', 'medium', W)]);
  await Promise.all([run('kk', 'hard', W), run('en', 'medium', M)]);
  await Promise.all([run('kk', 'easy', M), run('ru', 'medium', { width: 844, height: 390 })]);
  log(`  ${actions} actions × 3 levels, ${lines} lines of level 3`);
});
