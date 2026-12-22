// Easy / medium / hard walks (checks, gates, fault rounds, wording rules of the easy level).
import { area, log, fail, open } from './lib.mjs';

const DEC_V = /\d[,.]\d+\s?(В|V)\b/;
const BUS = /\b(I2C|SPI|UART|MOSI|MISO|SCK)\b/;
const TEST_TYPES = ['check', 'predict', 'flightquiz', 'faultfind', 'sensors', 'packet', 'busmatch', 'powertest'];
async function levelWalk(level, lang) {
  const { ctx, page, errors, external } = await open(lang, { width: 1280, height: 800 }, `&level=${level}`);
  const r = await page.evaluate(
    ({ TT, level }) => {
      const S = window.__sim;
      const out = { notDone: [], seen: [], opts: [], faultRounds: null, texts: [] };
      S.goto(0);
      let guard = 0;
      const grab = () =>
        out.texts.push([
          S.state.stepId,
          [
            ...document.querySelectorAll(
              '#cardBody .task, #cardBody .then, #cardBody .quiz, #cardBody .tr, #cardBody .tp, #cardBody .ts, #coach .c-text',
            ),
          ]
            .map((e) => e.textContent)
            .join(' | '),
          !!document.querySelector('#cardBody details.talk'),
          [...document.querySelectorAll('#cardBody .diagram svg')]
            .map((x) => x.getAttribute('aria-label') || '')
            .join(','),
        ]);
      while (guard++ < 80) {
        let g = 0;
        out.seen.push(S.state.stepId);
        while (!S.state.stepDone && g++ < 60) {
          const a = S.action();
          S.eng.ui.renderCard();
          grab();
          if (a && !a.doneFlag && TT.includes(a.d.type)) {
            if (a.d.type === 'check' && a.order) out.opts.push(a.order.length);
            if (a.d.type === 'faultfind') out.faultRounds = a.rounds;
            S.flushCoach();
            S.answer(true);
            S.flushCoach();
          } else S.completeAction();
        }
        if (!S.state.stepDone) out.notDone.push(S.state.stepId);
        S.eng.ui.renderCard();
        grab();
        const before = S.state.stepIdx;
        S.next();
        if (S.state.stepIdx === before) break;
      }
      out.spoken = S.eng.coach.spokenLog.map((x) => [x.k || '', x.text]);
      out.ideas = S.state.guided.ideas.length;
      out.gates = S.state.guided.gates.slice();
      out.know = document.querySelectorAll('#cardBody ul.know li').length;
      return out;
    },
    { TT: TEST_TYPES, level },
  );
  if (r.notDone.length) fail(`[${level}/${lang}] steps not completed: ${r.notDone.join(', ')}`);
  const missing = await page.evaluate('window.__sim.missingKeys()');
  if (missing.length) fail(`[${level}/${lang}] missing keys: ${missing.join(', ')}`);
  if (errors.length) fail(`[${level}/${lang}] console errors: ${[...new Set(errors)].slice(0, 6).join(' | ')}`);
  if (external.length) fail(`[${level}/${lang}] external requests: ${external.slice(0, 3).join(', ')}`);
  if (!r.know) fail(`[${level}/${lang}] end screen has no «what you now know» list`);
  if (level === 'easy') {
    const dec = r.texts.filter(([, x]) => DEC_V.test(x));
    const bus = r.texts.filter(([, x]) => BUS.test(x));
    const dg = r.texts.filter(([, , talk, svg]) => talk || /SPI|I2C|UART/.test(svg));
    if (dec.length)
      fail(
        `[easy/${lang}] decimal voltage shown: ${dec
          .slice(0, 3)
          .map(([id, x]) => id + ': ' + x.match(DEC_V)[0])
          .join('; ')}`,
      );
    if (bus.length)
      fail(
        `[easy/${lang}] bus names shown: ${[...new Set(bus.map(([id, x]) => id + ': ' + x.match(BUS)[0]))].slice(0, 6).join('; ')}`,
      );
    if (dg.length) fail(`[easy/${lang}] bus diagram shown on ${dg.map(([id]) => id).join(', ')}`);
    const sp = r.spoken.filter(([, x]) => DEC_V.test(x) || BUS.test(x));
    if (sp.length) fail(`[easy/${lang}] coach said decimals/bus names: ${[...new Set(sp.map(([k]) => k))].join(', ')}`);
    if (r.seen.includes('wrap-faults') || r.seen.includes('test-brain'))
      fail('[easy] fault round / bus test should be skipped');
    if (r.opts.some((n) => n !== 2)) fail('[easy] checks should have 2 answers');
  }
  if (level === 'hard') {
    if (r.opts.some((n) => n !== 3)) fail(`[hard/${lang}] checks with ${r.opts.filter((n) => n !== 3)} answers`);
    if (r.faultRounds !== 3) fail(`[hard/${lang}] fault round has ${r.faultRounds} satellites`);
  }
  if (level === 'medium' && r.faultRounds !== 1) fail(`[medium/${lang}] fault round has ${r.faultRounds} satellites`);
  log(
    `level walk ${level}/${lang}: ${r.seen.length} steps, ${r.opts.length} checks (${[...new Set(r.opts)].join('/')} answers), ideas passed ${r.ideas}, gates ${r.gates.join(',')}, fault satellites ${r.faultRounds ?? 0}, end-screen lines ${r.know}`,
  );
  await ctx.close();
}

await area('levels', async () => {
  await levelWalk('easy', 'ru');
  await levelWalk('medium', 'ru');
  await levelWalk('hard', 'ru');
  await levelWalk('easy', 'kk');
  await levelWalk('medium', 'en');
  await levelWalk('hard', 'kk');
});
