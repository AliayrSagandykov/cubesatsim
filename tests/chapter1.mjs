// v5 §6 proof: real-mouse (phone: touch) walk of the first chapter, a screenshot after every interaction.
import { proof, args, BASE, outDir, pictures } from './lib.mjs';
import { open } from '../tools/lib/browser.mjs';
import fs from 'node:fs';

await proof('chapter1', async (b) => {
  const base = BASE;
  const problems = [];
  for (const vps of (args.vps || '1470x800,390x844').split(',')) {
    const [w, h] = vps.split('x').map(Number);
    const touch = w < 700;
    const OUT = `${outDir('v5_walk')}${vps}_${args.level || 'medium'}/`;
    fs.rmSync(OUT, { recursive: true, force: true });
    fs.mkdirSync(OUT, { recursive: true });
    const { ctx, page, errors } = await open(
      b,
      base,
      { width: w, height: h },
      `&lang=${args.lang || 'ru'}&level=${args.level || 'medium'}`,
    );
    await page.evaluate(() => window.__sim.startGuided(true));
    const tap = async (x, y) => {
      if (touch) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
    };
    let n = 0;
    const log = [];
    let same = 0,
      last = '';
    const snap = async (what) => {
      await page.evaluate(() => window.__sim.renderOnce());
      const f = `${OUT}${String(n++).padStart(3, '0')}_${what.replace(/[^\w-]+/g, '_').slice(0, 40)}.jpg`;
      if (pictures) await page.screenshot({ path: f, type: 'jpeg', quality: 70 });
      log.push(f.split('/').pop());
    };
    await snap('start');
    for (let it = 0; it < 160; it++) {
      const S = await page.evaluate(() => {
        const S = window.__sim;
        const a = S.action();
        const c = S.eng.coach.cur;
        return {
          step: S.state.stepId,
          ch: S.steps.find((x) => x.id === S.state.stepId).ch,
          beat: S.beat(),
          done: S.state.stepDone,
          hb: S.eng.ui.hb.open,
          type: a && !a.doneFlag ? a.d.type : null,
          locked: a ? !!a.locked : false,
          busy: !!(c && !c.resolved),
          prog: a ? JSON.stringify(a.checklist().map((x) => x.count + x.state)) + (a.q?.key || '') : '',
          act: S.state.actionIdx,
        };
      });
      if (S.ch !== 'intro') break;
      const key = JSON.stringify(S);
      same = key === last ? same + 1 : 0;
      last = key;
      if (same > 6) {
        problems.push(`${vps}: stuck at ${key}`);
        break;
      }
      let did = '';
      if (S.hb) {
        const r = await page.evaluate(() => document.querySelector('#hbPop .hb-x').getBoundingClientRect().toJSON());
        await tap(r.x + r.width / 2, r.y + r.height / 2);
        did = 'close-handbook';
      } else if (S.beat === 'say') {
        const r = await page.evaluate(() => {
          const b = [
            ...document.querySelectorAll(
              '#coach .c-replies button, #coach .c-ok:not(.hidden), #coach .c-more:not(.hidden)',
            ),
          ].find((x) => x.offsetParent);
          const q = b?.getBoundingClientRect();
          return q ? { x: q.x + q.width / 2, y: q.y + q.height / 2, t: b.textContent } : null;
        });
        if (r) {
          await tap(r.x, r.y);
          did = 'coach-' + r.t;
        } else {
          const F = await page.evaluate(() => window.__sim.camFree());
          await tap(F.x + F.w * 0.1, F.y + F.h * 0.9);
          did = 'tap-stage-continue';
        }
      } else if (S.beat === 'ask') {
        if (S.locked) {
          await page.waitForTimeout(400);
          if (same > 2) await page.evaluate(() => window.__sim.flushCoach());
          continue;
        }
        const r = await page.evaluate(() => {
          const a = window.__sim.action();
          let el;
          if (a.d.type === 'safety') el = document.querySelector('#askBody .sf-ok');
          else {
            const i = a.order.findIndex((x) => x.ok);
            el = document.querySelectorAll('#askBody .qz-btn')[i];
          }
          const q = el?.getBoundingClientRect();
          return q
            ? { x: q.x + q.width / 2, y: q.y + q.height / 2, t: el.textContent.slice(0, 30), dis: el.disabled }
            : null;
        });
        if (!r || r.dis) {
          await page.waitForTimeout(300);
          continue;
        }
        await tap(r.x, r.y);
        did = 'answer-' + r.t;
      } else if (S.done || S.beat === 'reward') {
        const r = await page.evaluate(() => document.getElementById('btnNext').getBoundingClientRect().toJSON());
        await page.waitForTimeout(200);
        await tap(r.x + r.width / 2, r.y + r.height / 2);
        did = 'next';
      } else if (S.beat === 'do') {
        const c = await page.evaluate(() => {
          const S = window.__sim;
          S.renderOnce();
          return S.cta();
        });
        if (c && c.kind !== 'control') {
          await tap(c.x, c.y);
          did = c.kind + '-' + (c.tool || S.type);
        } else if (S.type === 'dial') {
          const r = await page.evaluate(() => {
            const a = window.__sim.action();
            const sel = a.ok() ? '.go' : a.val < a.d.min ? '.up' : '.dn';
            const b = document.querySelector('#cardBody ' + sel);
            const q = b?.getBoundingClientRect();
            return q && q.width ? { x: q.x + q.width / 2, y: q.y + q.height / 2, sel } : null;
          });
          if (r) {
            await tap(r.x, r.y);
            did = 'dial' + r.sel;
          } else {
            problems.push(`${vps}: dial control not visible`);
            await page.evaluate(() => window.__sim.completeAction());
            did = 'dial-(api)';
          }
        } else if (c) {
          await tap(c.x, c.y);
          did = 'control';
        } else {
          await page.waitForTimeout(300);
          continue;
        }
      }
      await page.waitForTimeout(250);
      await snap(S.step + '_' + did);
    }
    if (errors.length) problems.push(`${vps} console: ${errors.slice(0, 3).join(' | ')}`);
    console.log(`${vps}: ${log.length} screenshots`);
    await ctx.close();
  }
  return { checks: 1, problems };
});
