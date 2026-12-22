// v5 §2 proof: subject framing on every step (first beat + every do beat), say-click camera stillness, orbit pivot, picking.
import { proof, stillPages, args, BASE } from './lib.mjs';
import { open } from '../tools/lib/browser.mjs';

await proof('camera', async (b) => {
  stillPages();
  const base = BASE;
  const vps = (args.vps || '1470x800,390x844,1024x600,1728x1000').split(',').map((s) => {
    const [w, h] = s.split('x').map(Number);
    return { width: w, height: h };
  });
  const problems = [];
  let checks = 0;
  const bad = (c) =>
    c &&
    !(c.zoom > 1.001) && // a pose zoomed toward dense targets is checked by v5-actions
    (Math.min(c.mx, c.my) < 0.06 - 1e-3 ||
      Math.abs(c.cx) > 0.08 ||
      Math.abs(c.cy) > 0.08 ||
      (c.det && Math.max(c.fw, c.fh) > 0.5 + 1e-3));
  for (const vp of vps) {
    const { ctx, page, errors } = await open(b, base, vp, '&lang=ru&level=medium');
    await page.evaluate(() => window.__sim.startGuided(true));
    const steps = await page.evaluate(() => window.__sim.steps.map((s) => s.id));
    const worst = [];
    for (const id of steps) {
      const ok = await page.evaluate((id) => {
        const S = window.__sim;
        S.goto(id);
        return S.state.stepId === id;
      }, id);
      if (!ok) continue;
      let c = await page.evaluate(() => window.__sim.camCheck());
      checks++;
      if (!c) {
        problems.push(`${vp.width}x${vp.height} ${id} first: no subject`);
        continue;
      }
      if (bad(c)) problems.push(`${vp.width}x${vp.height} ${id} first: ${JSON.stringify(c)}`);
      worst.push([id, Math.min(c.mx, c.my)]);
      // say: clicking the stage advances the dialogue but must not move the camera
      const beat = await page.evaluate(() => window.__sim.beat());
      if (beat === 'say') {
        const p0 = await page.evaluate(() => {
          const st = window.__sim.stage;
          window.__flies = [];
          if (!st.__h) {
            st.__h = 1;
            const f = st.fly.bind(st);
            st.fly = (p, d) => {
              (window.__flies ||= []).push(new Error().stack.split('\n').slice(2, 7).join(' / '));
              f(p, d);
            };
          }
          return window.__sim.camPose();
        });
        const F = await page.evaluate(() => window.__sim.camFree());
        await page.mouse.click(F.x + F.w * 0.5, F.y + F.h * 0.5);
        await page.waitForTimeout(150);
        const p1 = await page.evaluate(() => {
          window.__sim.stage.finishAll();
          return window.__sim.camPose();
        });
        const dd = Math.hypot(...p0.p.map((v, i) => v - p1.p[i])) + Math.hypot(...p0.t.map((v, i) => v - p1.t[i]));
        const startedWork = await page.evaluate(
          () => window.__sim.beat() === 'do' && !!window.__sim.eng.cam.workActive(),
        );
        if (dd > 0.01 && !startedWork)
          problems.push(
            `${vp.width}x${vp.height} ${id} say click moved camera by ${dd.toFixed(2)} ` +
              JSON.stringify(
                await page.evaluate(() => ({
                  f: window.__flies,
                  b: window.__sim.beat(),
                  um: window.__sim.stage.userMoved,
                })),
              ),
          );
      }
      // walk the do beats
      for (let g = 0; g < 24; g++) {
        const st = await page.evaluate(() => {
          const S = window.__sim;
          S.advance();
          S.flushCoach();
          S.advance();
          return { beat: S.beat(), done: S.state.stepDone };
        });
        if (st.done) break;
        if (st.beat === 'do') {
          c = await page.evaluate(() => window.__sim.camCheck());
          checks++;
          if (bad(c)) problems.push(`${vp.width}x${vp.height} ${id} do#${g}: ${JSON.stringify(c)}`);
        }
        await page.evaluate(() => window.__sim.completeAction());
      }
    }
    // the camera rect of the work does not depend on what happens to stand in the coach's box: neither the buttons of the
    // dialogue when the step begins, nor a hint (v7 lost up to 23 % of the picture that way, and the labels with it)
    const free = () => page.evaluate(() => [window.__sim.camFree().w, window.__sim.camFree().h].join('×'));
    for (const id of ['solder-header', 'solder-board3', 'solder-reg', 'solder-board2']) {
      await page.evaluate((x) => {
        const S = window.__sim;
        S.goto(x);
        for (let g = 0; g < 30 && S.beat() === 'say'; g++) S.advance();
        S.relayout();
      }, id);
      const first = await free();
      const again = await page.evaluate(() => {
        const S = window.__sim,
          ui = S.eng.ui;
        ui._hk = ui._crK = null; // forget the measured heights, measure again without the dialogue
        S.relayout();
        return [S.camFree().w, S.camFree().h].join('×');
      });
      for (let k = 0; k < 2; k++) await page.evaluate(() => (window.__sim.eng.hint(), window.__sim.relayout()));
      const hinted = await free();
      checks += 2;
      const at = `${vp.width}x${vp.height} ${id}: camera rect ${first}`;
      if (again !== first) problems.push(`${at} after the dialogue, ${again} without it`);
      if (hinted !== first) problems.push(`${at} → ${hinted} by a hint`);
    }
    if (vp.width === 1470) {
      const n = await page.evaluate(() => {
        const S = window.__sim;
        S.goto('solder-board3');
        for (let g = 0; g < 30 && S.beat() === 'say'; g++) S.advance();
        S.renderOnce();
        const seen = (x) => getComputedStyle(x).display !== 'none' && x.textContent;
        return [...document.querySelectorAll('#labels .mk span')].filter(seen).length;
      });
      checks++;
      if (n !== 6) problems.push(`solder-board3: ${n} of 6 labels on the board`);
    }
    if (errors.length) problems.push(`${vp.width}x${vp.height} console: ${errors.slice(0, 3).join(' | ')}`);
    console.log(
      `${vp.width}x${vp.height}: tightest margins`,
      worst
        .sort((a, b) => a[1] - b[1])
        .slice(0, 4)
        .map(([a, m]) => a + ' ' + (m * 100).toFixed(1) + '%')
        .join(', '),
    );
    await ctx.close();
  }
  // ---- orbit pivot + picking (3 viewports)
  for (const vp of (args.pvps || '1024x600,1470x800,390x844').split(',').map((s) => {
    const [w, h] = s.split('x').map(Number);
    return { width: w, height: h };
  })) {
    const { ctx, page, errors } = await open(b, base, vp, '&lang=ru&level=medium');
    await page.evaluate(() => window.__sim.startGuided(true));
    const toDo = async (id) =>
      page.evaluate((id) => {
        const S = window.__sim;
        S.goto(id);
        for (let g = 0; g < 8 && S.beat() !== 'do'; g++) {
          S.flushCoach();
          S.advance();
        }
        S.stage.finishAll();
        return S.beat();
      }, id);
    for (const id of ['intro-welcome', 'solder-board3', 'case-usb', 'battery-volt']) {
      await toDo(id);
      const before = await page.evaluate(() => window.__sim.pivotScreen());
      const F = await page.evaluate(() => window.__sim.camFree());
      const cv = await page.evaluate(() => {
        const r = document.getElementById('gl').getBoundingClientRect();
        return { x: r.x, y: r.y };
      });
      const x0 = cv.x + F.x + F.w * 0.12,
        y0 = cv.y + F.y + F.h * 0.85;
      if (vp.width < 700) {
        await page.touchscreen.tap(x0, y0);
      }
      await page.mouse.move(x0, y0);
      await page.mouse.down();
      for (let k = 1; k <= 10; k++) await page.mouse.move(x0 + k * 14, y0 - k * 3);
      await page.mouse.up();
      const after = await page.evaluate(() => {
        const S = window.__sim;
        for (let k = 0; k < 30; k++) S.renderOnce();
        return { p: S.pivotScreen(), um: S.stage.userMoved, pose: S.camPose() };
      });
      const d = Math.hypot(after.p.x - before.x, after.p.y - before.y);
      checks++;
      if (!after.um) problems.push(`${vp.width}x${vp.height} ${id} orbit drag did not register`);
      if (d > 3) problems.push(`${vp.width}x${vp.height} ${id} orbit moved the subject centre by ${d.toFixed(1)} px`);
      // Home returns the base pose
      const hp = await page.evaluate(() => {
        const S = window.__sim;
        S.home();
        const c = S.camCheck();
        return c;
      });
      checks++;
      if (bad(hp) || hp.userMoved) problems.push(`${vp.width}x${vp.height} ${id} Home: ${JSON.stringify(hp)}`);
    }
    // a detail focus (kit check ticks): centred within 8 %, at most 50 % of the free rect; eases back afterwards
    {
      await toDo('wrap-check');
      for (let k = 0; k < 6; k++) {
        const btn = await page.$$('#cardBody .ticks button, #askBody .ticks button');
        if (!btn[k]) break;
        await btn[k].click();
        await page.waitForTimeout(60);
        const c = await page.evaluate(() => window.__sim.camCheck());
        checks++;
        if (await page.evaluate(() => window.__sim.state.stepDone)) break;
        if (!c.det || bad(c)) problems.push(`${vp.width}x${vp.height} detail tick ${k}: ${JSON.stringify(c)}`);
      }
    }
    // picking: click every target marker of pick actions at its projected position
    for (const id of ['intro-tools', 'solder-kit', 'solder-joints', 'frame-gps', 'case-top']) {
      let beat = await toDo(id);
      let guard = 0;
      while ((await page.evaluate(() => window.__sim.action()?.d.type)) !== 'pick' && guard++ < 6) {
        await page.evaluate(() => window.__sim.completeAction());
        await toDo;
        beat = await page.evaluate(() => {
          const S = window.__sim;
          for (let g = 0; g < 8 && S.beat() !== 'do'; g++) {
            S.flushCoach();
            S.advance();
          }
          return S.beat();
        });
      }
      let clicks = 0;
      const cv = await page.evaluate(() => {
        const r = document.getElementById('gl').getBoundingClientRect();
        return { x: r.x, y: r.y };
      });
      for (let k = 0; k < 14; k++) {
        const st = await page.evaluate(() => {
          const S = window.__sim;
          S.renderOnce();
          for (let g = 0; g < 8 && S.beat() !== 'do'; g++) {
            S.flushCoach();
            S.advance();
          }
          const a = S.action();
          if (!a || a.d.type !== 'pick' || a.doneFlag) return null;
          if (a.d.tool && S.state.tool !== a.d.tool) S.tool(a.d.tool);
          const m = S.markers().filter(
            (x) => x.id.startsWith(a.prefix) && /target/.test(x.cls) && !/done|dim/.test(x.cls),
          );
          return { m: m[0], n: a.found.size + a.taps };
        });
        if (!st || !st.m) break;
        if (vp.width < 700) await page.touchscreen.tap(cv.x + st.m.x, cv.y + st.m.y);
        else await page.mouse.click(cv.x + st.m.x, cv.y + st.m.y);
        await page.waitForTimeout(120);
        clicks++;
        await page.evaluate(() => {
          const hb = window.__sim.eng.ui.hb;
          if (hb.open) hb.close();
        }); // the tools step introduces each tool with its handbook card
        const n2 = await page.evaluate(() => {
          const a = window.__sim.action();
          return a && a.d.type === 'pick' && !a.doneFlag ? a.found.size + a.taps : 999;
        });
        checks++;
        if (n2 <= st.n) {
          problems.push(
            `${vp.width}x${vp.height} ${id} click on marker ${st.m.id} at (${st.m.x.toFixed(0)},${st.m.y.toFixed(0)}) did not pick it`,
          );
          break;
        }
      }
      if (!clicks) problems.push(`${vp.width}x${vp.height} ${id}: no pick markers clicked`);
      const done = await page.evaluate(() => {
        const S = window.__sim;
        const a = S.eng.actions.find((x) => x && x.d.type === 'pick');
        return !a || a.doneFlag;
      });
      if (!done) problems.push(`${vp.width}x${vp.height} ${id}: pick action not complete after ${clicks} clicks`);
      else console.log(`  pick ${vp.width}x${vp.height} ${id}: ${clicks} markers clicked, all picked`);
    }
    // ray picking with the view offset: the ray through an object's projected centre hits that object
    const rp = await page.evaluate(() => {
      const S = window.__sim;
      const bad = [];
      let n = 0;
      const V = S.stage.camera.position.constructor;
      for (const id of ['frame-board1', 'battery-bms', 'case-plexi', 'solder-board3']) {
        S.goto(id);
        S.stage.finishAll();
        S.renderOnce();
        for (const o of ['board1', 'board3', 'pack', 'bottom', 'plate_mid']) {
          const obj = S.world.o3(o);
          if (!obj || !S.eng.cam.visChain(obj)) continue;
          const meshes = [];
          obj.traverseVisible((m) => {
            if (m.isMesh && !m.isInstancedMesh && m.geometry?.index) meshes.push(m);
          });
          if (!meshes.length) continue;
          for (let k = 0; k < 6; k++) {
            const m = meshes[(k * 7) % meshes.length];
            const g = m.geometry;
            const ix = g.index;
            const tri = ((k * 9973) % (ix.count / 3)) | 0;
            const P = new V();
            const T = [0, 1, 2].map((q) =>
              new V().fromBufferAttribute(g.attributes.position, ix.getX(tri * 3 + q)).applyMatrix4(m.matrixWorld),
            );
            P.add(T[0])
              .add(T[1])
              .add(T[2])
              .multiplyScalar(1 / 3);
            const N = new V().subVectors(T[1], T[0]).cross(new V().subVectors(T[2], T[0]));
            if (N.length() < 1e-3) continue;
            N.normalize();
            const toCam = new V().subVectors(S.stage.camera.position, P).normalize();
            if (N.dot(toCam) < 0.25 && m.material.side !== 2) continue;
            const p = S.project(P.x, P.y, P.z);
            const F = S.camFree();
            if (p.x < F.x || p.x > F.x + F.w || p.y < F.y || p.y > F.y + F.h) continue;
            const hits = S.stage.ray(p.x, p.y).intersectObject(m, false);
            const dist = P.distanceTo(S.stage.camera.position);
            n++;
            if (!hits.some((h) => Math.abs(h.distance - dist) < 0.6)) bad.push(id + ':' + o + ' tri ' + tri);
          }
        }
      }
      return { n, bad };
    });
    checks += rp.n;
    for (const x of rp.bad) problems.push(`${vp.width}x${vp.height} ray miss ${x}`);
    if (errors.length) problems.push(`${vp.width}x${vp.height} console: ${errors.slice(0, 3).join(' | ')}`);
    await ctx.close();
  }
  return { checks, problems };
});
