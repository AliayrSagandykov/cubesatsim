// v5b proof: every action with targets in every step gets its own working pose — working subject fills 60–86 % of the
// camera rect, centred within 4 %, ≥ 6 % margin; no target ring overlaps a neighbour; all targets on screen inside the
// camera rect. First frames of solder / tin / route / connect actions → shots/v5_actions/ (+ contact sheets).
import { proof, stillPages, args, BASE, outDir, pictures } from './lib.mjs';
import { open } from '../tools/lib/browser.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

await proof('actions', async (b) => {
  stillPages();
  const base = BASE;
  const problems = [];
  let checks = 0;
  const OUT = outDir('v5_actions');
  const SHOT = new Set(['solder', 'tin', 'route', 'connect']);
  const SHOTVP = new Set(['1470x800', '390x844']);
  for (const vps of (args.vps || '1280x680,1470x800,1920x1080,390x844').split(',')) {
    const [w, h] = vps.split('x').map(Number);
    const shots = [];
    if (SHOTVP.has(vps)) {
      fs.rmSync(OUT + vps, { recursive: true, force: true });
      fs.mkdirSync(OUT + vps, { recursive: true });
    }
    const { ctx, page, errors } = await open(
      b,
      base,
      { width: w, height: h },
      `&lang=${args.lang || 'ru'}&level=${args.level || 'medium'}`,
    );
    await page.evaluate(() => window.__sim.startGuided(true));
    const steps = await page.evaluate(() => window.__sim.steps.map((s) => s.id));
    let worst = { fill: [1, ''], fillMax: [0, ''], ring: [99, ''] };
    const zooms = [];
    for (const id of steps) {
      if (
        !(await page.evaluate((id) => {
          const S = window.__sim;
          S.goto(id);
          return S.state.stepId === id;
        }, id))
      )
        continue;
      for (let k = 0; k < 14; k++) {
        const st = await page.evaluate(() => {
          const S = window.__sim;
          for (let g = 0; g < 10 && S.beat() !== 'do' && S.beat() !== 'ask'; g++) {
            S.flushCoach();
            S.advance();
          }
          S.stage.finishAll();
          S.renderOnce();
          const a = S.action();
          if (!a || S.state.stepDone) return null;
          return { type: a.d.type, idx: S.state.actionIdx, beat: S.beat(), work: !!S.eng.cam.workActive() };
        });
        if (!st) break;
        if (st.beat === 'do' && st.work) {
          const r = await page.evaluate(() => {
            const S = window.__sim;
            S.renderOnce();
            const c = S.camCheck();
            const F = S.stage.free;
            const a = S.action();
            const its = [...S.eng.overlay.items.values()].filter(
              (i) => !i.isLabel && !/\blbl\b/.test(i.el.className) && i.id.startsWith(a.prefix) && i.pos,
            );
            const off = its
              .filter((i) => i.sx == null || i.sx < F.x || i.sx > F.x + F.w || i.sy < F.y || i.sy > F.y + F.h)
              .map((i) => i.id);
            const vis = its.filter((i) => i.sx != null && i.el.style.visibility !== 'hidden');
            let minGap = 99,
              pair = '';
            const dia = (i) => parseFloat(getComputedStyle(i.el, '::before').width) || 0;
            for (let x = 0; x < vis.length; x++)
              for (let y = x + 1; y < vis.length; y++) {
                const d = Math.hypot(vis[x].sx - vis[y].sx, vis[x].sy - vis[y].sy);
                const gap = d - (dia(vis[x]) + dia(vis[y])) / 2;
                if (gap < minGap) {
                  minGap = gap;
                  pair = vis[x].id + '/' + vis[y].id;
                }
              }
            // UI zones must not cover a target
            const under = vis
              .filter((i) => {
                const cv = document.getElementById('gl').getBoundingClientRect();
                const el = document.elementFromPoint(cv.x + i.sx, cv.y + i.sy);
                return el && !(el.id === 'gl' || el.closest('#labels') || el.id === 'spot');
              })
              .map((i) => i.id);
            // labels: not under UI, not covered by another target's ring or label
            const cv = document.getElementById('gl').getBoundingClientRect();
            const labs = vis
              .map((i) => [i, i.el.querySelector('span')])
              .filter(
                ([i, sp]) =>
                  sp &&
                  sp.textContent &&
                  getComputedStyle(sp).display !== 'none' &&
                  sp.getBoundingClientRect().width > 0,
              );
            const hit = (A, B) => A.left < B.right && B.left < A.right && A.top < B.bottom && B.top < A.bottom;
            const labBad = [];
            for (const [i, sp] of labs) {
              const R = sp.getBoundingClientRect();
              const el = document.elementFromPoint(R.left + R.width / 2, R.top + R.height / 2);
              if (el && !(el.id === 'gl' || el.closest('#labels') || el.id === 'spot')) labBad.push(i.id + ' under UI');
              for (const j of vis) {
                if (j === i) continue;
                const r = dia(j) / 2;
                if (
                  r > 0 &&
                  hit(R, {
                    left: cv.x + j.sx - r,
                    right: cv.x + j.sx + r,
                    top: cv.y + j.sy - r,
                    bottom: cv.y + j.sy + r,
                  })
                )
                  labBad.push(i.id + ' covered by ring ' + j.id);
              }
              for (const [k, sq] of labs)
                if (k !== i && hit(R, sq.getBoundingClientRect())) labBad.push(i.id + ' overlaps label ' + k.id);
            }
            // targets' box at the zoomed pose: inside the camera rect
            let tIn = true;
            if (c.zoom > 1.001) {
              const T = vis.map((i) => [i.sx, i.sy]);
              tIn = T.every(([x, y]) => x >= F.x && x <= F.x + F.w && y >= F.y && y <= F.y + F.h);
            }
            // side panel at its content height
            const P = document.getElementById('actPanel');
            let panel = null;
            if (P && P.offsetParent && !P.classList.contains('hidden')) {
              const h = P.getBoundingClientRect().height;
              const h0 = P.style.height;
              P.style.height = 'auto';
              const nat = P.scrollHeight;
              P.style.height = h0;
              panel = { h: Math.round(h), nat };
            }
            return { c, off, minGap, pair, n: vis.length, under, labBad: [...new Set(labBad)], tIn, panel };
          });
          checks++;
          const L = `${vps} ${id}#${st.idx} ${st.type}`;
          if (r.c.zoom <= 1.001) {
            // zoom 1: the whole context box (8 projected corners) inside the rect, 70–84 %, centred
            if (r.c.fill < 0.7 - 1e-3 || r.c.fill > 0.84 + 1e-3)
              problems.push(`${L}: context fill ${(r.c.fill * 100).toFixed(1)} %`);
            if (Math.min(r.c.mx, r.c.my) < 0.06 - 1e-3)
              problems.push(`${L}: context box margin ${(Math.min(r.c.mx, r.c.my) * 100).toFixed(1)} %`);
            if (Math.abs(r.c.cx) > 0.04 || Math.abs(r.c.cy) > 0.04)
              problems.push(`${L}: off-centre ${(r.c.cx * 100).toFixed(1)} / ${(r.c.cy * 100).toFixed(1)} %`);
          } else if (!r.tIn) problems.push(`${L}: zoomed ×${r.c.zoom.toFixed(2)} but targets leave the rect`);
          if (r.c.board && r.c.elev < 40 - 0.5)
            problems.push(`${L}: board work seen from ${r.c.elev.toFixed(1)}° (< 40°)`);
          if (r.labBad.length) problems.push(`${L}: labels ${r.labBad.slice(0, 3).join('; ')}`);
          if (r.panel && r.panel.h > r.panel.nat + 6)
            problems.push(`${L}: side panel ${r.panel.h}px for ${r.panel.nat}px of content`);
          zooms.push(r.c.zoom);
          if (r.n > 1 && r.minGap < -0.5)
            problems.push(`${L}: rings overlap (${r.pair}, gap ${r.minGap.toFixed(1)} px)`);
          if (r.off.length) problems.push(`${L}: targets off the camera rect: ${r.off.slice(0, 4).join(', ')}`);
          if (r.under.length) problems.push(`${L}: targets under UI: ${r.under.slice(0, 4).join(', ')}`);
          if (r.c.fill < worst.fill[0]) worst.fill = [r.c.fill, L];
          if (r.c.fill > worst.fillMax[0]) worst.fillMax = [r.c.fill, L];
          if (r.n > 1 && r.minGap < worst.ring[0]) worst.ring = [r.minGap, L];
          if (SHOTVP.has(vps) && SHOT.has(st.type)) {
            const f = `${OUT}${vps}/${id}_${st.idx}_${st.type}.jpg`;
            if (pictures) await page.screenshot({ path: f, type: 'jpeg', quality: 70 });
            if (pictures) shots.push(f);
          }
        }
        await page.evaluate(() => window.__sim.completeAction());
      }
    }
    if (errors.length) problems.push(`${vps} console: ${errors.slice(0, 3).join(' | ')}`);
    console.log(
      `${vps}: zoomed actions ${zooms.filter((z) => z > 1.001).length}/${zooms.length} (max ×${Math.max(1, ...zooms).toFixed(2)}); fill min ${(worst.fill[0] * 100).toFixed(1)} % (${worst.fill[1]}), max ${(worst.fillMax[0] * 100).toFixed(1)} %, smallest ring gap ${worst.ring[0].toFixed(1)} px (${worst.ring[1]})`,
    );
    if (shots.length)
      try {
        execFileSync('python3', [
          '-c',
          `
from PIL import Image, ImageDraw
fs=sys.argv[2:]; ims=[Image.open(f) for f in fs]; W,H=ims[0].size; land=W>H; tw=480 if land else 240; th=int(H*tw/W); cols=4 if land else 6
for s in range(0,len(ims),cols*3):
  part=list(zip(fs[s:s+cols*3],ims[s:s+cols*3])); rows=(len(part)+cols-1)//cols; sh=Image.new('RGB',(cols*tw,rows*(th+16)),(10,18,69)); d=ImageDraw.Draw(sh)
  for k,(f,im) in enumerate(part):
    x=(k%cols)*tw; y=(k//cols)*(th+16); sh.paste(im.resize((tw,th)),(x,y+16)); d.text((x+3,y+2),f.split('/')[-1],fill=(255,210,26))
  sh.save(sys.argv[1]+'_sheet%d.jpg'%(s//(cols*3)),quality=80)`,
          OUT + vps,
          ...shots,
        ]);
      } catch (e) {
        console.log('  (contact sheet skipped: ' + e.message.split('\n')[0] + ')');
      }
    await ctx.close();
  }
  return { checks, problems };
});
