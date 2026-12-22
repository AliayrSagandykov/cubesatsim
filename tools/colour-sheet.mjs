// Emphasis states side by side on a work-mat step and on a studio step → shots/v7_colour/<width>x<height>.jpg
// The two pictures of a pair must read as the same effect (colours: css/base.css).   node tools/colour-sheet.mjs
import fs from 'node:fs';
import path from 'node:path';
import { launch } from './lib/browser.mjs';
import { SHOTS, STANDALONE } from './lib/paths.mjs';
import { answer, drive } from '../tests/reach.mjs';

const OUT = path.join(SHOTS, 'v7_colour');
fs.mkdirSync(OUT, { recursive: true });
const press = (n) => async (p) => {
  for (let i = 0; i < n; i++) {
    await p.keyboard.press('h');
    await p.waitForTimeout(200);
  }
};
const ui = (fn) => (p) => p.evaluate(fn);
const S = [
  ['dialogue', 'say'],
  ['work', 'do'],
  ['hint 2', 'do', press(2)],
  ['question', 'ask'],
  ['wrong answer', 'ask', (p) => answer(p, false)],
  ['pause over a question', 'ask', (p) => p.keyboard.press('Escape')],
  ['help', 'do', ui(() => window.__sim.eng.ui.helpPop(true))],
  ['handbook', 'do', ui(() => window.__sim.eng.ui.openHandbook({ tab: 'tools' }))],
];
const b = await launch();
for (const [w, h] of [
  [1470, 800],
  [390, 844],
]) {
  const cells = [];
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, isMobile: w < 700 });
  const p = await ctx.newPage();
  await p.goto(`${STANDALONE}?lang=ru&level=medium`);
  await p.waitForFunction('window.__sim && !document.getElementById("loading")');
  await p.evaluate(() => window.__sim.startGuided(true));
  for (const [name, beat, more] of S)
    for (const step of ['solder-board2', 'frame-holders']) {
      await p.evaluate(() => (window.__sim.eng.ui.closeTop(), window.__sim.eng.resume()));
      await drive(p, step, beat);
      await p.waitForTimeout(1700);
      await more?.(p);
      await p.waitForTimeout(700);
      cells.push([
        `${name} — ${step === 'solder-board2' ? 'work mat' : 'studio'}`,
        (await p.screenshot({ type: 'jpeg', quality: 82 })).toString('base64'),
      ]);
    }
  await ctx.close();
  const cw = w > 700 ? 640 : 230;
  const cols = w > 700 ? 2 : 8;
  const s = await b.newPage({ viewport: { width: cols * (cw + 10) + 20, height: 200 } });
  await s.setContent(
    `<body style="margin:10px;background:#444;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:10px;font:13px sans-serif;color:#fff">${cells.map(([n, d]) => `<div>${n}<br><img style="width:${cw}px" src="data:image/jpeg;base64,${d}"></div>`).join('')}</body>`,
  );
  await s.waitForTimeout(300);
  await s.screenshot({ path: path.join(OUT, `${w}x${h}.jpg`), fullPage: true, type: 'jpeg', quality: 86 });
  await s.close();
  console.log('wrote', path.join(OUT, `${w}x${h}.jpg`));
}
await b.close();
