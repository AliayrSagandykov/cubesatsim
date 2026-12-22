// The keyboard map: every state × every key → the expected effect and nothing else. The map itself: engine/input.js.
import { area, fail, log, open } from './lib.mjs';
import { STATES, installReach, now } from './reach.mjs';

const KEYS = ['Escape', 'p', 'з', 'Enter', 'Space', '1', '2', '3', 'h', '?', 'i', 'ArrowLeft', 'ArrowRight', 'f'];
const over = (o) => ({ Escape: 'close', p: 'close', з: 'close', Enter: 'close', Space: 'close', ...o }); // the ✕ has the focus
const game = { Escape: 'pause', p: 'pause', з: 'pause', '?': 'help', i: 'handbook', ArrowLeft: 'back' };
const work = { ...game, h: 'hint', 1: 'tool', 2: 'tool', 3: 'tool' };
const EXPECT = {
  dialogue: { ...game, Enter: 'line', Space: 'line' },
  work: { ...work },
  question: { ...work, 1: 'answer', 2: 'answer', 3: undefined },
  explanation: { ...game, Enter: 'go on', Space: 'go on' },
  'safety rules': { ...work, 1: undefined, 2: undefined, 3: undefined, Enter: 'progress', Space: 'progress' },
  'time-skip': { ...work, 2: 'tool', 3: 'tool', 1: 'tool' },
  help: over(),
  handbook: over(),
  drawer: over(),
  inspect: { Escape: 'leave inspect', p: 'leave inspect', з: 'leave inspect', i: 'handbook' },
  'free build': {
    Escape: 'pause',
    p: 'pause',
    з: 'pause',
    Enter: 'line',
    Space: 'line',
    i: 'handbook' /* line = the power test answers */,
  },
  'free build task': { ...work, ArrowLeft: undefined },
  pause: { Escape: 'resume', p: 'resume', з: 'resume', Enter: 'resume', Space: 'resume' /* the focused button */ },
  settings: { Escape: 'close', p: 'close', з: 'close', Enter: 'close' /* its yellow button */ },
};
const EXTRA = {
  pause: async (p) => (await STATES.question.go(p), await p.keyboard.press('Escape')),
  settings: async (p) => {
    await STATES.question.go(p);
    await p.keyboard.press('Escape');
    await p.click('#pSettings');
  },
};
function effect(a, b) {
  const out = [];
  if (a.paused !== b.paused) out.push(b.paused ? 'pause' : 'resume');
  else if (a.top !== b.top)
    out.push(
      b.top === 'help'
        ? 'help'
        : /handbook/.test(b.top)
          ? 'handbook'
          : /help|handbook|drawer|modal/.test(a.top)
            ? 'close'
            : `window ${a.top || 'game'} → ${b.top || 'game'}`,
    );
  if (a.inspect !== b.inspect) out.push('leave inspect');
  if (a.step !== b.step) return ['back'];
  if (a.tool !== b.tool) out.push('tool');
  if (b.hints !== a.hints) out.push('hint');
  else if (!out.length && a.miss !== b.miss) out.push(b.miss ? 'answer' : 'go on');
  else if (!out.length && a.progress !== b.progress) out.push('progress');
  else if (!out.length && a.q !== b.q) out.push('answer');
  else if (!out.length && a.coachI !== b.coachI) out.push('line');
  return out;
}
const snap = async (p) => ({
  ...(await now(p)),
  ...(await p.evaluate(() => {
    const c = window.__sim.eng.coach.cur;
    return {
      miss: document.getElementById('askPop').classList.contains('miss'),
      q: window.__sim.action()?.q?.key || '',
      hints: window.__hints,
      coachI:
        window.__sim.eng.coach.history.length +
        '/' +
        (c ? c.i + (c.typed >= c.full.length ? '+' : '') + !!c.acked : ''),
    };
  })),
});
await area('keys', async () => {
  const { ctx, page: p, errors } = await open('ru', { width: 1280, height: 800 }, '&level=medium');
  await installReach(p);
  await p.evaluate(() => {
    const S = window.__sim;
    S.startGuided(true);
    window.__hints = 0;
    const h = S.eng.hint;
    S.eng.hint = function (...a) {
      window.__hints++;
      return h.apply(this, a);
    };
  });
  let n = 0;
  for (const [name, want] of Object.entries(EXPECT)) {
    for (const k of KEYS) {
      if (await p.evaluate(() => window.__sim.eng.ui.closeTop())) await p.waitForTimeout(10);
      await p.evaluate(() => (window.__sim.eng.ui.closeTop(), window.__sim.eng.resume(), window.__sim.inspect(false)));
      await (EXTRA[name] || STATES[name].go)(p);
      if (name === 'dialogue') await p.waitForTimeout(500);
      const a = await snap(p);
      if (k === 'з')
        await p.evaluate(() =>
          (document.activeElement || document.body).dispatchEvent(
            new KeyboardEvent('keydown', { key: 'з', code: 'KeyP', bubbles: true, cancelable: true }),
          ),
        );
      else await p.keyboard.press(k);
      await p.waitForTimeout(name === 'free build' ? 60 : 25);
      const b = await snap(p);
      const got = effect(a, b);
      const exp = want[k] ? [want[k]] : [];
      n++;
      // the time-skip goes on by itself; a question's right answer finishes the step
      const g = got.filter((x) => !(name === 'time-skip' && x === 'progress'));
      const tool = exp[0] === 'tool' && !g.length; // it may be in hand already
      if (
        g.join() !== exp.join() &&
        !tool &&
        !(exp[0] === 'answer' && /answer|progress|go on|ask → game/.test(g[0] || '') && g.length === 1)
      )
        fail(`${name} + ${k}: expected «${exp.join() || 'nothing'}», got «${g.join() || 'nothing'}»`);
      if (name === 'time-skip')
        await p.evaluate(
          () => (window.__sim.eng.resume(), (window.__sim.eng.fastText = true), window.__sim.completeAction()),
        );
    }
  }
  // a held key is one press; two keys at once never answer and go on together
  await p.evaluate(() => (window.__sim.eng.ui.closeTop(), window.__sim.eng.resume(), window.__sim.inspect(false)));
  await STATES.work.go(p);
  for (let i = 0; i < 6; i++) await p.keyboard.down('Escape');
  await p.keyboard.up('Escape');
  if (!(await now(p)).paused) fail('a held Escape toggled the pause more than once');
  await p.keyboard.press('Escape');
  // Tab stays inside the window; the focus comes back afterwards
  for (const [open, box, back] of [
    [() => p.keyboard.press('Escape'), '#pauseOv', null],
    [() => p.click('.c-help'), '#helpPop', 'c-help'],
    [() => p.click('#btnBook'), '#hbPop', 'btnBook'],
  ]) {
    await STATES.work.go(p);
    await open();
    for (const key of ['Tab', 'Shift+Tab'])
      for (let i = 0; i < 24; i++) {
        await p.keyboard.press(key);
        const out = await p.evaluate(
          (box) => (document.activeElement.closest(box) ? null : document.activeElement.outerHTML.slice(0, 80)),
          box,
        );
        if (out) {
          fail(`${key} leaves ${box}: ${out}`);
          break;
        }
      }
    const ring = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    if (ring === 'none') fail(`${box}: no focus ring on the element reached with Tab`);
    await p.keyboard.press('Escape');
    if (
      back &&
      !(await p.evaluate((b) => document.activeElement.id === b || document.activeElement.classList.contains(b), back))
    )
      fail(
        `${box}: the focus did not return to ${back}: ` +
          (await p.evaluate(() => document.activeElement.outerHTML.slice(0, 80))),
      );
  }
  if (errors.length) fail('console: ' + [...new Set(errors)].slice(0, 3).join(' | '));
  log(`  ${n} state × key pairs`);
  await ctx.close();
});
