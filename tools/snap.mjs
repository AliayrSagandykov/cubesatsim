// Visual regression captures from the stand-alone file → snap/current/ (PNG). Compare with `npm run snap:diff`.
//   node tools/snap.mjs                  all captures           --only=solder   only names containing "solder"
//   node tools/snap.mjs --out=baseline   records a new baseline (only after an intended visual change)
//   node tools/snap.mjs --url=…          another build      --theme=dark   the dark theme (into --out=dark)
// What makes a capture reproducible: the page runs on a fake clock that this script advances by hand, Math.random is
// seeded per picture, the render loop is off (test mode), CSS animations and transitions are off, the coach does not blink.
import fs from 'node:fs';
import path from 'node:path';
import { STANDALONE, SNAP, parseArgs } from './lib/paths.mjs';
import { launch } from './lib/browser.mjs';

const args = parseArgs();
const base = args.url || STANDALONE;
const OUT = path.join(SNAP, args.out || 'current');
const only = args.only ? String(args.only) : null;
if (!only) fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const DESK = { width: 1470, height: 800 },
  PHONE = { width: 390, height: 844 };
const t0 = Date.now();
let count = 0;
const problems = [];

async function session(browser, vp) {
  const mob = vp.width < 700;
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: mob, isMobile: mob });
  await ctx.addInitScript(() => {
    let s = 1;
    Math.random = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    window.__seed = (n) => {
      s = (n % 2147483646) + 1;
    };
  });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => problems.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text());
  });
  await p.clock.install({ time: 0 });
  await p.goto(`${base}${base.includes('?') ? '&' : '?'}test=1&lang=ru&level=medium`);
  await p.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 });
  if (args.theme) await p.evaluate((t) => window.__sim.eng.setSetting('theme', t), String(args.theme));
  await p.clock.pauseAt(600000);
  await p.clock.runFor(1500);
  await p.addStyleTag({
    content:
      '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}',
  });
  const seed = (name) =>
    p.evaluate((n) => {
      let h = 7;
      for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 2147483646;
      window.__seed(h);
    }, name);
  const shot = async (name, wait = 2000) => {
    if (wait) await p.clock.runFor(wait);
    await p.evaluate(() => {
      const S = window.__sim,
        c = S.eng.coach;
      c.blinkT = 1e9;
      c.fs.blink = false;
      c.drawFace();
      document.activeElement?.blur?.();
      S.renderOnce();
    });
    if (only && !name.includes(only)) return;
    await p.screenshot({ path: path.join(OUT, name + '.png') });
    count++;
  };
  return { ctx, p, seed, shot, E: (f, a) => p.evaluate(f, a) };
}
const stepIds = (s) => s.E(() => window.__sim.steps.map((x) => x.id));

// first frame of every step; with `actions` also the first frame of every action (the approach of tools/lead_v5c.mjs)
async function steps(browser, vp, tag, actions, pick) {
  const s = await session(browser, vp);
  await s.E(() => window.__sim.startGuided(true));
  const ids = await stepIds(s);
  for (const [i, id] of ids.entries()) {
    if (!pick(i, ids.length)) continue;
    const n = String(i).padStart(2, '0');
    await s.seed(id);
    if (
      !(await s.E((id) => {
        const S = window.__sim;
        S.goto(id);
        return S.state.stepId === id;
      }, id))
    )
      continue;
    await s.shot(`${tag}_${n}_${id}`, 400);
    if (!actions) continue;
    const seen = new Set();
    for (let k = 0; k < 24; k++) {
      const at = await s.E(() => {
        const S = window.__sim;
        for (let g = 0; g < 30 && S.beat() === 'say'; g++) S.advance();
        const a = S.action();
        return {
          id: S.state.stepId,
          beat: S.beat(),
          done: S.state.stepDone,
          act: a && a.d ? a.d.type + '-' + a.d.id : null,
        };
      });
      if (at.id !== id || at.done || !at.act) break;
      if (!seen.has(at.act)) {
        seen.add(at.act);
        await s.seed(id + at.act);
        await s.shot(`${tag}_${n}_${id}_${String(seen.size).padStart(2, '0')}_${at.act}`);
      }
      await s.E(() => window.__sim.completeAction());
      await s.p.clock.runFor(300);
    }
  }
  await s.ctx.close();
}
async function screens(browser, vp, tag) {
  const s = await session(browser, vp);
  const { E, shot, seed, p } = s;
  const ui = async (name, fn, a) => {
    await seed(name);
    await E(fn, a);
    await shot(`${tag}_ui_${name}`);
  };
  await ui('menu', () => window.__sim.openMenu());
  await ui('levels', () => document.getElementById('mNew').click());
  await ui('hud', () => {
    document.getElementById('modal').click();
    const S = window.__sim;
    S.startGuided(true);
    S.goto('frame-rods');
    S.flushCoach();
    S.advance();
  });
  await ui('pause', () => window.__sim.pause());
  await ui('settings', () => document.getElementById('pSettings').click());
  await ui('handbook_tools', () => {
    document.getElementById('setClose').click();
    const S = window.__sim;
    S.resume();
    S.eng.ui.openHandbook({ tab: 'tools' });
  });
  await ui('handbook_card', () => window.__sim.eng.ui.hb.show({ tab: 'tools', id: 'iron' }));
  await ui('handbook_parts', () => window.__sim.eng.ui.hb.show({ tab: 'parts' }));
  await ui('handbook_safety', () => window.__sim.eng.ui.hb.show({ tab: 'safety' }));
  await ui('safety', () => {
    const S = window.__sim;
    S.eng.ui.hb.close();
    S.goto('intro-safety');
    S.flushCoach();
    S.advance();
  });
  await ui('question', () => {
    const S = window.__sim;
    S.goto('solder-reg');
    S.flushCoach();
    while (S.action().d.type !== 'check') S.completeAction();
    S.flushCoach();
    const a = S.action();
    a.locked = false;
    a.refresh();
  });
  await ui('help', () => {
    const S = window.__sim;
    S.goto('battery-volt');
    S.flushCoach();
    S.eng.ui.helpPop(true);
  });
  await ui('inspect', () => {
    const S = window.__sim;
    S.goto('wrap-inspect');
    S.flushCoach();
    S.inspect(true);
  });
  await ui('sandbox', () => {
    const S = window.__sim;
    S.inspect(false);
    S.startSandbox();
    S.flushCoach();
  });
  await ui('end', () => {
    const S = window.__sim;
    S.goto('wrap-inspect');
    S.flushCoach();
  });
  await s.ctx.close();
}
const run = async (jobs) => {
  const b = await launch();
  for (const j of jobs) await j(b);
  await b.close();
};
await Promise.all([
  run([(b) => steps(b, DESK, 'd', true, (i, n) => i < n * 0.42)]),
  run([
    (b) => steps(b, DESK, 'd', true, (i, n) => i >= n * 0.42),
    (b) => screens(b, DESK, 'd'),
    (b) => screens(b, PHONE, 'm'),
  ]),
  run([(b) => steps(b, PHONE, 'm', false, () => true)]),
]);
console.log(
  `snap: ${count} pictures in ${path.relative(process.cwd(), OUT) || OUT}, ${Math.round((Date.now() - t0) / 1000)} s`,
);
if (problems.length) {
  console.log('FAIL console errors: ' + [...new Set(problems)].slice(0, 5).join(' | '));
  process.exit(1);
}
