// The two simulators side by side: CanSat (the reference of the shared design) | CubeSat, the same kinds of screens, light
// and dark, on a large window and on a phone → shots/v8_ref/.   node tools/design-sheet.mjs [--only=menu] [--th=light]
// The CanSat pictures are taken once from its built page (--cansat=file.html) and kept in shots/v8_ref/cs/.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, SHOTS, STANDALONE, parseArgs } from './lib/paths.mjs';
import { launch } from './lib/browser.mjs';

const args = parseArgs();
const CANSAT = path.resolve(args.cansat || path.join(ROOT, '../../cansat_in/x/cansatsim/CanSat_Lab.html'));
const OUT = path.join(SHOTS, 'v8_ref');
const CS = path.join(OUT, 'cs'),
  CU = path.join(OUT, 'cu');
for (const d of [CS, CU]) fs.mkdirSync(d, { recursive: true });
const VPS = [
  [1470, 800],
  [390, 844],
];
const THEMES = args.th ? [args.th] : ['light', 'dark'];
// screen → the state of CanSat, the state of CubeSat
const PAIRS = [
  ['menu', 'menu', 'menu'],
  ['menu_cont', 'menu_cont', 'menu_cont'],
  ['level', 'level', 'level'],
  ['dialog', 'dialog', 'dialog'],
  ['work', 'task_a_zones', 'work'],
  ['work_place', 'task_i_cer', 'work_place'],
  ['work_solder', 'task_i_solder1', 'work_solder'],
  ['work_panel', 'task_b_mm', 'work_panel'],
  ['hint1', 'hint1', 'hint1'],
  ['hint2', 'hint2', 'hint2'],
  ['hint3', 'hint3', 'hint3'],
  ['ask', 'ask', 'ask'],
  ['wrong', 'wrong', 'wrong'],
  ['pause', 'pause', 'pause'],
  ['settings', 'settings', 'settings'],
  ['chapters', 'chapters', 'chapters'],
  ['handbook', 'ency', 'handbook'],
  ['handbook_card', 'ency_card', 'handbook_card'],
  ['inspect', 'inspect', 'inspect'],
].filter(([n]) => !args.only || n.includes(args.only));

async function cansat(b, w, h, th) {
  const need = PAIRS.some(([, c]) => !fs.existsSync(path.join(CS, `${th}_${w}_${c}.png`)));
  if (!need) return;
  if (!fs.existsSync(CANSAT)) throw new Error('no CanSat page: ' + CANSAT + ' (--cansat=file.html)');
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, isMobile: w < 700 });
  const p = await ctx.newPage();
  await p.goto(pathToFileURL(CANSAT).href + '?lang=ru&test=1');
  await p.waitForFunction('window.__sim');
  await p.evaluate((t) => window.__sim.eng.setSetting('theme', t), th);
  const E = (f, a) => p.evaluate(f, a);
  const shot = async (n) => {
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(CS, `${th}_${w}_${n}.png`) });
  };
  await p.waitForTimeout(1200);
  await shot('menu');
  await p.click('#mMission');
  await shot('level');
  await p.keyboard.press('Escape');
  await E(() => {
    const S = window.__sim;
    S.eng.state.levelChosen = true;
    S.setDifficulty('medium');
    S.goto('a_hello');
  });
  await p.waitForTimeout(2600);
  await shot('dialog');
  for (const id of ['a_zones', 'i_cer', 'i_solder1', 'b_mm']) {
    await E((i) => window.__sim.goto(i), id);
    await p.waitForTimeout(500);
    await shot('task_' + id);
  }
  await E(() => window.__sim.goto('a_zones'));
  await p.waitForTimeout(500);
  for (const n of [1, 2, 3]) {
    await E(() => window.__sim.eng.hint());
    await shot('hint' + n);
  }
  await E(() => window.__sim.goto('d_twins'));
  await p.waitForTimeout(800);
  for (let i = 0; i < 6 && !(await E(() => window.__sim.eng.quiz.open)); i++) {
    await p.keyboard.press('Enter');
    await p.waitForTimeout(500);
  }
  await shot('ask');
  await E(() => document.querySelectorAll('.q-opt')[1].click());
  await shot('wrong');
  await E(() => window.__sim.goto('a_hello'));
  await E(() => window.__sim.eng.pause());
  await shot('pause');
  await E(() => (window.__sim.eng.resume(), window.__sim.ui.settings()));
  await shot('settings');
  await E(() => (window.__sim.ui.closeModal(), window.__sim.ui.drawer()));
  await shot('chapters');
  await E(() => (window.__sim.ui.closeModal(), window.__sim.openMode('menu')));
  await shot('menu_cont');
  await E(() => window.__sim.openMode('ency'));
  await shot('ency');
  await E(() => document.querySelector('.en-tile').click());
  await shot('ency_card');
  await E(() => (window.__sim.openMode('menu'), window.__sim.openMode('inspect')));
  await shot('inspect');
  await ctx.close();
}

async function cubesat(b, w, h, th) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, isMobile: w < 700 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('page error', e.message));
  await p.goto(`${args.url || STANDALONE}?lang=ru&level=medium`);
  await p.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 });
  const E = (f, a) => p.evaluate(f, a);
  await E((t) => window.__sim.eng.setSetting('theme', t), th);
  const want = (n) => PAIRS.some(([, , c]) => c === n);
  const shot = async (n, wait = 900) => {
    if (!want(n)) return;
    await p.waitForTimeout(wait);
    await E(() => window.__sim.renderOnce());
    await p.screenshot({ path: path.join(CU, `${th}_${w}_${n}.png`) });
  };
  const say = () =>
    E(() => {
      const S = window.__sim;
      for (let g = 0; g < 30 && S.beat() === 'say'; g++) S.advance();
    });
  const go = async (id, n = 0) => {
    await E(([i, k]) => window.__sim.goto(i, k), [id, n]);
    await say();
  };
  await shot('menu', 1800);
  await p.click('#mNew');
  await shot('level');
  await p.keyboard.press('Escape');
  await E(() => window.__sim.startGuided(true));
  await E(() => window.__sim.goto('solder-esp32'));
  await p.waitForTimeout(4200);
  await shot('dialog');
  await go('intro-tools');
  await shot('work', 2500);
  if (want('hint1') || want('hint2') || want('hint3'))
    for (const n of [1, 2, 3]) {
      await E(() => window.__sim.eng.hint());
      await shot('hint' + n, 1600);
    }
  await go('solder-board3');
  await shot('work_place', 2500);
  if (want('work_solder')) {
    await go('solder-board3');
    await E(() => {
      const S = window.__sim;
      while (S.action().d.type !== 'solder') S.completeAction();
      S.tool('iron');
    });
    await say();
    await shot('work_solder', 2500);
  }
  await go('battery-volt');
  await E(() => window.__sim.completeAction());
  await say();
  await shot('work_panel', 2500);
  if (want('ask') || want('wrong')) {
    await go('test-sensors');
    await E(() => {
      const S = window.__sim;
      while (S.action().d.type !== 'check') S.completeAction();
      S.flushCoach();
    });
    await shot('ask', 1500);
    await E(() => window.__sim.answer(false));
    await shot('wrong', 1500);
    await E(() => window.__sim.ack());
  }
  await E(() => window.__sim.goto('solder-esp32'));
  await E(() => window.__sim.pause());
  await shot('pause');
  await E(() => window.__sim.resume());
  await E(() => window.__sim.eng.ui.settings());
  await shot('settings');
  await p.keyboard.press('Escape');
  await E(() => window.__sim.eng.ui.toggleDrawer(true));
  await shot('chapters');
  await E(() => window.__sim.eng.ui.toggleDrawer(false));
  await E(() => window.__sim.openMenu());
  await shot('menu_cont', 1800);
  await E(() => window.__sim.eng.ui.openHandbook());
  await shot('handbook');
  await E(() => window.__sim.eng.ui.hb.show({ tab: 'tools', id: 'iron' }));
  await shot('handbook_card');
  await E(() => (window.__sim.eng.ui.hb.close(), window.__sim.eng.openInspectFromMenu()));
  await shot('inspect', 1800);
  await ctx.close();
}

const b = await launch();
for (const [w, h] of VPS)
  for (const th of THEMES) {
    await cansat(b, w, h, th);
    await cubesat(b, w, h, th);
  }
const page = await b.newPage();
let n = 0;
for (const [w, h] of VPS)
  for (const th of THEMES)
    for (const [name, c, u] of PAIRS) {
      const src = (d, x) =>
        'data:image/png;base64,' + fs.readFileSync(path.join(d, `${th}_${w}_${x}.png`)).toString('base64');
      await page.setViewportSize({ width: 2 * w + 10, height: h });
      await page.setContent(
        `<body style="margin:0;display:flex;gap:10px;background:#fff"><img src="${src(CS, c)}"><img src="${src(CU, u)}">`,
      );
      await page.screenshot({ path: path.join(OUT, `${th}_${w}_${name}.jpg`), type: 'jpeg', quality: 86 });
      n++;
    }
await b.close();
console.log(`${n} pairs → ${OUT} (CanSat | CubeSat)`);
