// Shared by every test area. Each tests/<area>.mjs runs on its own:
//   node tests/pointer.mjs            against the stand-alone file (default)
//   node tests/pointer.mjs --site     against site/ on the local server (started automatically if it is not running)
//   node tests/pointer.mjs --url=…    against any other address
//   … --shots                         also writes screenshots to shots/ (slow; off by default)
// Exit code 0 = passed. Every failure is printed as a line starting with "FAIL".
import fs from 'node:fs';
import path from 'node:path';
import { STANDALONE, SERVER, SHOTS, ROOT, SITE, parseArgs } from '../tools/lib/paths.mjs';
import { launch, lowRes, still } from '../tools/lib/browser.mjs';
import { ensureServer } from '../tools/lib/server.mjs';

export { ROOT, SITE, SHOTS, STANDALONE, SERVER };
export const args = parseArgs();
export const BASE = args.url || (args.site ? SERVER : STANDALONE);
export const OUT = SHOTS;
fs.mkdirSync(OUT, { recursive: true });
export const pictures = !!args.shots; // screenshots are evidence for people, not assertions: only with --shots
export const LANGS = args.quick ? ['ru'] : ['kk', 'ru', 'en'];
export const outDir = (name) => {
  const d = path.join(SHOTS, name);
  fs.mkdirSync(d, { recursive: true });
  return d + path.sep;
};
export const viewports = (def) => (args.vps || def).split(',');

const failures = [];
export const log = (...a) => console.log(...a);
export const fail = (m) => {
  failures.push(m);
  console.log('FAIL', m);
};

export let browser = null;
export async function openBrowser() {
  if (!BASE.startsWith('file:')) await ensureServer();
  browser = await launch();
  if (!pictures) lowRes(browser);
  return browser;
}
export { ensureServer };
export const stillPages = () => {
  if (!pictures) still(browser);
}; // geometry-only areas call this first

// one test area: starts Chrome, runs the body, prints the summary and sets the exit code
export async function area(name, body) {
  const t0 = Date.now();
  try {
    await openBrowser();
    await body();
  } catch (e) {
    fail('exception: ' + (e.stack || e.message));
  }
  await browser?.close().catch(() => {});
  log(
    `\n${name}: ${failures.length ? 'FAILED' : 'PASSED'} in ${Math.round((Date.now() - t0) / 1000)} s — ${failures.length} failure(s)`,
  );
  for (const f of failures) log(' - ' + f);
  process.exit(failures.length ? 1 : 0);
}
// the proof scripts collect their own list of problems
export async function proof(name, body) {
  await area(name, async () => {
    const r = await body(browser);
    log(`${name} checks ${r.checks} problems ${r.problems.length}`);
    for (const p of r.problems) fail(p);
  });
}

export async function open(lang, vp = { width: 1280, height: 800 }, extra = '') {
  const ctx = await browser.newContext({
    viewport: vp,
    deviceScaleFactor: 1,
    hasTouch: vp.width < 700,
    isMobile: vp.width < 700,
  });
  const page = await ctx.newPage();
  const errors = [];
  const external = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('request', (r) => {
    const u = r.url();
    if (!/^(https?:\/\/localhost(:\d+)?\/|file:|data:|blob:)/.test(u)) external.push(u);
  });
  const sep = BASE.includes('?') ? '&' : '?';
  await page.goto(`${BASE}${sep}test=1&lang=${lang}${extra}`, { timeout: 90000 }); // beside the matrix the machine is busy
  await page.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 });
  await page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 5000 }).catch(() => {});
  return { ctx, page, errors, external };
}

// ---- page helpers
export const render = (p) => p.evaluate('window.__sim.renderOnce()');
export const st = (p) => p.evaluate('window.__sim.state');
export async function shot(p, name) {
  await render(p);
  if (pictures) await p.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 72 });
}
export async function markers(p, prefix = '') {
  await render(p);
  return (await p.evaluate('window.__sim.markers()')).filter((m) => m.id.startsWith(prefix));
}
export async function clickAt(p, x, y) {
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.up();
  await render(p);
}
export async function hold(p, x, y, ms, feedAt) {
  await p.mouse.move(x, y);
  await p.mouse.down();
  if (feedAt != null) {
    await p.waitForTimeout(feedAt);
    await p.keyboard.press('Space');
    await p.waitForTimeout(Math.max(0, ms - feedAt));
  } else await p.waitForTimeout(ms);
  await p.mouse.up();
  await render(p);
}
export const tool = (p, k) => p.keyboard.press(String(k));
export async function expectAction(p, idx, label) {
  await p.waitForTimeout(550);
  await render(p);
  const s = await st(p);
  if (s.actionIdx < idx && !s.stepDone) fail(`pointer ${label}: actionIdx ${s.actionIdx} < ${idx}`);
  else log('  ok', label);
  return s;
}
