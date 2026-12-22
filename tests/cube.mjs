// v5 §3 proof: faces / edges / corners of the view cube give the expected camera direction (≤ 1°), subject centred
// and fully visible; Home returns the base pose; the cube's drawing always matches the camera.
import { proof, stillPages, args, BASE, outDir, pictures } from './lib.mjs';
import { open } from '../tools/lib/browser.mjs';

await proof('cube', async (b) => {
  stillPages();
  const base = BASE;
  const problems = [];
  let checks = 0;
  const OUT = outDir('v5_cube');

  const CASES = [
    ['top', '0,1,0'],
    ['bottom', '0,-1,0'],
    ['front', '0,0,1'],
    ['back', '0,0,-1'],
    ['right', '1,0,0'],
    ['left', '-1,0,0'],
    ['edge', '1,0,1'],
    ['edge', '-1,1,0'],
    ['edge', '0,1,1'],
    ['edge', '1,-1,0'],
    ['corner', '1,1,1'],
    ['corner', '-1,1,-1'],
  ];
  for (const vps of (args.vps || '1470x800,390x844').split(',')) {
    const [w, h] = vps.split('x').map(Number);
    const touch = w < 700;
    const { ctx, page, errors } = await open(b, base, { width: w, height: h }, '&lang=ru&level=medium');
    for (const [step, lang] of [
      ['battery-bms', 'ru'],
      ['case-usb', 'kk'],
      ['solder-board3', 'en'],
    ]) {
      await page.evaluate(
        ({ step, lang }) => {
          const S = window.__sim;
          S.setLang(lang);
          if (S.state.mode !== 'guided') S.startGuided(true);
          S.goto(step);
          for (let g = 0; g < 8 && S.beat() !== 'do'; g++) {
            S.flushCoach();
            S.advance();
          }
          S.relayout();
        },
        { step, lang },
      );
      const base0 = await page.evaluate(() => window.__sim.camPose());
      for (const [kind, dir] of CASES) {
        // the region may face away from the camera: turn to a view where it is visible first (via the API), then click it
        await page.evaluate((dir) => {
          const S = window.__sim;
          const d = dir.split(',').map(Number);
          const v = new S.stage.camera.position.constructor(...d).normalize();
          v.add(new S.stage.camera.position.constructor(0.35, 0.3, 0.4)).normalize();
          S.eng.cam.camView(v);
          S.stage.finishAll();
          S.renderOnce();
          S.eng.ui.vc.sync(true);
        }, dir);
        const r = await page.evaluate((dir) => {
          const el = document.querySelector(`#vcube [data-dir="${dir}"]`);
          if (!el) return null;
          const q = el.getBoundingClientRect();
          const top = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2);
          return { x: q.x + q.width / 2, y: q.y + q.height / 2, hit: top === el };
        }, dir);
        checks++;
        if (!r) {
          problems.push(`${vps} ${step} ${kind} ${dir}: region not drawn`);
          continue;
        }
        if (touch) await page.touchscreen.tap(r.x, r.y);
        else await page.mouse.click(r.x, r.y);
        await page.waitForTimeout(80);
        const c = await page.evaluate(() => {
          const S = window.__sim;
          S.stage.finishAll();
          S.renderOnce();
          const P = S.camPose();
          const d = P.p.map((v, i) => v - P.t[i]);
          const L = Math.hypot(...d);
          return { d: d.map((x) => x / L), c: S.camCheck() };
        });
        const e = dir.split(',').map(Number);
        const eL = Math.hypot(...e);
        const ang =
          (Math.acos(
            Math.min(
              1,
              c.d.reduce((s, x, i) => s + (x * e[i]) / eL, 0),
            ),
          ) *
            180) /
          Math.PI;
        if (ang > 1) problems.push(`${vps} ${step} ${kind} ${dir}: view direction off by ${ang.toFixed(2)}°`);
        if (Math.min(c.c.mx, c.c.my) < 0.06 - 1e-3 || Math.abs(c.c.cx) > 0.08 || Math.abs(c.c.cy) > 0.08)
          problems.push(`${vps} ${step} ${kind} ${dir}: subject ${JSON.stringify(c.c)}`);
        // the cube drawing matches the camera: the face whose normal is closest to the view direction is drawn on top, nearest the centre
        const fr = await page.evaluate(() => {
          const S = window.__sim;
          S.eng.ui.vc.sync(true);
          const g = [...document.querySelectorAll('#vcube .vc-face')];
          return g.length ? g[g.length - 1].dataset.face : null;
        });
        const N = {
          top: [0, 1, 0],
          bottom: [0, -1, 0],
          front: [0, 0, 1],
          back: [0, 0, -1],
          right: [1, 0, 0],
          left: [-1, 0, 0],
        };
        const dots = Object.entries(N)
          .map(([k, n]) => [k, n.reduce((s, x, i) => s + x * c.d[i], 0)])
          .sort((a, b2) => b2[1] - a[1]);
        const best = dots[0][0];
        const tie = dots[0][1] - dots[1][1] < 0.05; // edge / corner views: two or three faces equally in front
        if (tie ? !dots.filter((x) => dots[0][1] - x[1] < 0.05).some((x) => x[0] === fr) : fr !== best)
          problems.push(`${vps} ${step} ${kind} ${dir}: cube front face ${fr}, camera faces ${best}`);
      }
      // Home returns the base pose
      const home = await page.evaluate(() =>
        document.querySelector('#vcube .vc-home').getBoundingClientRect().toJSON(),
      );
      if (touch) await page.touchscreen.tap(home.x + home.width / 2, home.y + home.height / 2);
      else await page.mouse.click(home.x + home.width / 2, home.y + home.height / 2);
      const hp = await page.evaluate(() => {
        window.__sim.stage.finishAll();
        return window.__sim.camPose();
      });
      const dd = Math.hypot(...hp.p.map((v, i) => v - base0.p[i])) + Math.hypot(...hp.t.map((v, i) => v - base0.t[i]));
      checks++;
      if (dd > 0.5) problems.push(`${vps} ${step}: Home did not return the base pose (${dd.toFixed(2)})`);
      // drag on the cube orbits
      const sv = await page.evaluate(() => document.querySelector('#vcube svg').getBoundingClientRect().toJSON());
      await page.mouse.move(sv.x + sv.width * 0.5, sv.y + sv.height * 0.5);
      await page.mouse.down();
      for (let k = 1; k <= 6; k++) await page.mouse.move(sv.x + sv.width * 0.5 + k * 8, sv.y + sv.height * 0.5);
      await page.mouse.up();
      const dp = await page.evaluate(() => window.__sim.camPose());
      checks++;
      if (Math.hypot(...dp.p.map((v, i) => v - hp.p[i])) < 1)
        problems.push(`${vps} ${step}: drag on the cube did not orbit`);
      // big render of the cube for looking at it
      await page.evaluate(() => {
        window.__sim.home();
        window.__sim.renderOnce();
        window.__sim.eng.ui.vc.sync(true);
      });
      if (pictures) await page.screenshot({ path: `${OUT}${vps}_${step}_${lang}.png` });
      await page.evaluate(() => {
        const S = window.__sim;
        S.home();
      });
    }
    if (errors.length) problems.push(`${vps} console: ${errors.slice(0, 3).join(' | ')}`);
    await ctx.close();
  }
  return { checks, problems };
});
