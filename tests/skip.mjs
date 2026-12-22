// v5 §4 proof: real mouse/touch soldering on every multi-pin solder action; the time-skip button appears at the
// right moment beside the objective pill, fully visible and unobstructed, and completes the joints.
import { proof, stillPages, args, BASE, outDir, pictures } from './lib.mjs';
import { open } from '../tools/lib/browser.mjs';

await proof('skip', async (b) => {
  stillPages();
  const base = BASE;
  const problems = [];
  let checks = 0;
  const OUT = outDir('v5_skip');

  for (const level of (args.levels || 'medium,hard,easy').split(','))
    for (const vps of (args.vps || '1024x600,1470x800,390x844').split(',')) {
      const [w, h] = vps.split('x').map(Number);
      const vp = { width: w, height: h };
      const touch = w < 700;
      const { ctx, page, errors } = await open(b, base, vp, `&lang=ru&level=${level}`, { clock: true });
      // the mouse and the touches are real, only the waiting is not: the fake clock passes `ms` (easy: in frames of 200 ms, its joints complete inside the render loop)
      const pass = async (ms) => {
        if (level !== 'easy') {
          await page.clock.runFor(ms);
          return;
        }
        for (let t = 0; t < ms; t += 200) await page.clock.fastForward(Math.min(200, ms - t));
      };
      const until = async (fn, ms) => {
        for (let t = 0; t <= ms; t += 200) {
          if (await page.evaluate(fn)) return true;
          await pass(200);
        }
        return false;
      };
      await page.evaluate(() => window.__sim.startGuided(true));
      // run the real render loop (frame hooks drive the tap-and-watch joint on easy)
      if (level === 'easy')
        await page.evaluate(() => {
          const st = window.__sim.stage;
          st.paused = false;
          if (!st.raf) st.start();
        });
      const steps = await page.evaluate(() =>
        window.__sim.steps.filter((s) => s.actions.includes('solder')).map((s) => s.id),
      );
      const need = { medium: 1, hard: 3, easy: 1 }[level];
      for (const id of steps) {
        await page.evaluate((id) => {
          const S = window.__sim;
          S.goto(id);
        }, id);
        for (let ai = 0; ai < 12; ai++) {
          const st = await page.evaluate(() => {
            const S = window.__sim;
            for (let g = 0; g < 10 && S.beat() !== 'do'; g++) {
              S.flushCoach();
              S.advance();
              if (S.beat() === 'ask') S.completeAction();
            }
            const a = S.action();
            if (!a || S.state.stepDone) return null;
            return { type: a.d.type, n: a.list ? a.list.length : 0, hand: !!a.d.hand, idx: S.state.actionIdx };
          });
          if (!st) break;
          if (st.type !== 'solder' || st.n < 2) {
            await page.evaluate(() => window.__sim.completeAction());
            continue;
          }
          const label = `${level} ${vps} ${id}#${st.idx} (${st.n} pins${st.hand ? ', by hand' : ''})`;
          await page.evaluate(() => {
            const S = window.__sim;
            S.tool('iron');
            S.eng.autoFeed = true;
            const ui = S.eng.ui;
            if (!ui.__ff) {
              ui.__ff = 1;
              const f = ui.showSkip.bind(ui);
              ui.showSkip = (on) => {
                if (on) window.__ffShown = true;
                f(on);
              };
            }
            window.__ffShown = false;
          });
          let handDone = 0,
            appeared = -1;
          for (let k = 0; k < st.n + 2; k++) {
            const vis = await page.evaluate(() => {
              const b = document.querySelector('#coach .c-objact');
              if (!b || b.hidden || !b.offsetParent) return null;
              const r = b.getBoundingClientRect();
              const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
              return {
                x: r.x,
                y: r.y,
                w: r.width,
                h: r.height,
                top: !!el && (el === b || b.contains(el)),
                inVp: r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
                clip: b.scrollWidth > b.clientWidth + 2 || b.scrollHeight > b.clientHeight + 2,
                text: b.textContent,
              };
            });
            if (vis && appeared < 0) appeared = handDone;
            if (vis && level !== 'easy') {
              checks++;
              if (!vis.top || !vis.inVp || vis.clip)
                problems.push(`${label}: skip button obstructed/outside/clipped ${JSON.stringify(vis)}`);
              if (st.hand) problems.push(`${label}: skip offered on a by-hand part`);
              if (handDone < need) problems.push(`${label}: skip offered after ${handDone} joints (needs ${need})`);
              if (pictures)
                await page.screenshot({ path: `${OUT}${level}_${vps}_${id}_${st.idx}.jpg`, type: 'jpeg', quality: 60 });
              if (touch) await page.touchscreen.tap(vis.x + vis.w / 2, vis.y + vis.h / 2);
              else await page.mouse.click(vis.x + vis.w / 2, vis.y + vis.h / 2);
              await pass(150);
              const badge = await page.evaluate(() => window.__ffShown);
              if (!badge) problems.push(`${label}: no ПЕРЕМОТКА badge`);
              if (
                !(await until(() => {
                  const a = window.__sim.action();
                  return !a || a.d.type !== 'solder' || a.doneFlag || a.good >= a.list.length;
                }, 30000))
              )
                problems.push(`${label}: skip did not finish`);
              break;
            }
            // one real joint: press and hold on the next unsoldered pin (easy: tap)
            const m = await page.evaluate(() => {
              const S = window.__sim;
              S.renderOnce();
              const a = S.action();
              if (!a || a.d.type !== 'solder' || a.doneFlag) return null;
              const k = a.list.findIndex((j) => a.st(j) !== 'good');
              if (k < 0) return null;
              const it = S.markers().find((x) => x.id === a.prefix + k);
              const c = document.getElementById('gl').getBoundingClientRect();
              return it ? { x: c.x + it.x, y: c.y + it.y } : { miss: k };
            });
            if (!m) break;
            if (m.miss != null) {
              problems.push(`${label}: pin ${m.miss} marker hidden`);
              break;
            }
            await page.mouse.move(m.x, m.y);
            await page.mouse.down();
            await pass(level === 'easy' ? 80 : 2300);
            await page.mouse.up();
            if (level === 'easy') await pass(2600);
            await pass(150);
            handDone = await page.evaluate(() => {
              const a = window.__sim.action();
              return a && a.d.type === 'solder' ? a.hand : 99;
            });
            if (level === 'easy') {
              // automatic fast-forward after the tap
              const ff = await until(() => {
                const a = window.__sim.action();
                return !a || a.d.type !== 'solder' || !!a.skipping || a.good >= a.list.length;
              }, 4000);
              checks++;
              if (!ff) problems.push(`${label}: easy did not fast-forward after the tap`);
              if (
                !(await until(() => {
                  const a = window.__sim.action();
                  return !a || a.d.type !== 'solder' || a.good >= a.list.length;
                }, 30000))
              )
                problems.push(`${label}: easy skip did not finish`);
              appeared = 1;
              break;
            }
          }
          const fin = await page.evaluate(() => {
            const a = window.__sim.action();
            return !a || a.d.type !== 'solder' || a.good >= a.list.length;
          });
          if (!fin && !st.hand) problems.push(`${label}: joints not completed (skip appeared after ${appeared})`);
          if (st.hand && level !== 'easy') {
            checks++;
            if (appeared >= 0) problems.push(`${label}: skip shown on by-hand part`);
          }
          if (!st.hand && level !== 'easy' && appeared < 0 && st.n > need)
            problems.push(`${label}: skip never appeared`);
          if (fin || st.hand)
            console.log(
              `  ok ${label}: skip ${appeared >= 0 ? 'after ' + appeared + ' hand joint(s)' : 'not offered'}`,
            );
          await page.evaluate(() => {
            const S = window.__sim;
            const a = S.action();
            if (a && a.d.type === 'solder' && !a.doneFlag) S.completeAction();
          });
          await pass(400);
        }
      }
      if (errors.length) problems.push(`${level} ${vps} console: ${errors.slice(0, 3).join(' | ')}`);
      await ctx.close();
    }
  return { checks, problems };
});
