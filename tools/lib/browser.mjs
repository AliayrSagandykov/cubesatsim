// One way to start Chrome and open the game, shared by the tools and the tests.
//   SIM_CHROME_CHANNEL   browser channel for Playwright (default "chrome"; "" = Playwright's own Chromium)
import { playwright } from './paths.mjs';

const { chromium } = await playwright();
export const CHROME_ARGS = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--allow-file-access-from-files',
  '--no-first-run',
  '--disable-background-networking',
  '--disable-component-update',
  '--disable-sync',
  '--disable-default-apps',
];
export async function launch(extra = []) {
  const channel = process.env.SIM_CHROME_CHANNEL ?? 'chrome';
  return chromium.launch({ ...(channel ? { channel } : {}), args: [...CHROME_ARGS, ...extra] });
}
// For checks that read positions and texts, not pixels: the 3D picture is drawn at a third of its resolution (software
// WebGL is what makes tests slow). Page layout, projection and picking work in CSS pixels and do not change.
export function lowRes(browser) {
  const make = browser.newContext.bind(browser);
  browser.newContext = async (o) => {
    const ctx = await make(o);
    await ctx.addInitScript(() =>
      Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => 0.3 }),
    );
    return ctx;
  };
  return browser;
}
// For checks of geometry only: no CSS animations, transitions or background blur (each of them repaints the whole page).
export function still(browser) {
  const make = browser.newContext.bind(browser);
  browser.newContext = async (o) => {
    const ctx = await make(o);
    await ctx.addInitScript(() =>
      document.addEventListener('DOMContentLoaded', () => {
        const st = document.createElement('style');
        st.textContent =
          '*,*::before,*::after{animation:none!important;transition:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
        document.head.appendChild(st);
      }),
    );
    return ctx;
  };
  return browser;
}
// { clock: true } puts the page on a fake clock that stands still until the caller moves it (page.clock.runFor / fastForward)
export async function open(browser, base, vp, q = '', { clock = false } = {}) {
  const mob = vp.width < 700;
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: mob, isMobile: mob });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  if (clock) await page.clock.install({ time: 0 });
  await page.goto(base + (base.includes('?') ? '&' : '?') + 'test=1' + q);
  await page.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 });
  if (clock) {
    await page.clock.pauseAt(600000);
    await page.clock.runFor(300);
  } else await page.waitForTimeout(300);
  return { ctx, page, errors };
}
export const render = (p) => p.evaluate('window.__sim.renderOnce()');
