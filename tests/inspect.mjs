// Inspect mode: every wire can be picked by a click and names its two ends.
import { area, log, fail, open, render, shot } from './lib.mjs';

async function inspectWires() {
  const { ctx, page: p, errors } = await open('en');
  await p.evaluate(() => window.__sim.goto('wrap-inspect'));
  await p.evaluate(() => window.__sim.inspect(true));
  await render(p);
  await p.uncheck('#inspectPanel [data-layer="panels"]');
  await p.uncheck('#inspectPanel [data-layer="case"]');
  await render(p);
  await shot(p, 'inspect_layers');
  const wires = await p.evaluate(() =>
    [...window.__sim.world.wires.values()].filter((w) => window.__sim.world.ws.wire[w.id]).map((w) => w.id),
  );
  let okN = 0;
  const bad = [];
  for (const id of wires) {
    // try a few points along the wire until the click picks this wire
    const ptsOnScreen = await p.evaluate((id) => {
      const w = window.__sim.world.wires.get(id);
      const S = window.__sim;
      return [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9].map((u) => {
        const v = w.curve.getPoint(u);
        return S.project(v.x, v.y, v.z);
      });
    }, id);
    let hit = false;
    for (const q of ptsOnScreen) {
      if (q.x < 270 || q.x > 870 || q.y < 70 || q.y > 780) continue;
      await p.mouse.click(q.x, q.y);
      await render(p);
      const txt = await p.evaluate(() => {
        const e = document.querySelector('#infoPop');
        return e && !e.classList.contains('hidden') ? e.textContent : '';
      });
      const sel = await p.evaluate(() => window.__sim.eng._selWire?.id);
      if (sel === id && txt.includes('→')) {
        hit = true;
        break;
      }
    }
    if (hit) okN++;
    else bad.push(id);
  }
  log(`inspect: ${okN}/${wires.length} wires picked by click with from → to`);
  if (bad.length) {
    // retry the misses from another angle (some wires hide behind others from one view)
    for (const ang of [
      [-300, 200, 330],
      [300, 150, -330],
      [-260, 330, -300],
      [40, 120, 420],
    ]) {
      if (!bad.length) break;
      await p.evaluate((a) => {
        const S = window.__sim;
        S.stage.fly({ p: a, t: [0, 95, 0] }, 0);
      }, ang);
      await render(p);
      for (const id of [...bad]) {
        const pts = await p.evaluate((id) => {
          const w = window.__sim.world.wires.get(id);
          const S = window.__sim;
          return [0.5, 0.3, 0.7, 0.15, 0.85].map((u) => {
            const v = w.curve.getPoint(u);
            return S.project(v.x, v.y, v.z);
          });
        }, id);
        for (const q of pts) {
          if (q.x < 270 || q.x > 870 || q.y < 70 || q.y > 780) continue;
          await p.mouse.click(q.x, q.y);
          await render(p);
          if ((await p.evaluate(() => window.__sim.eng._selWire?.id)) === id) {
            bad.splice(bad.indexOf(id), 1);
            okN++;
            break;
          }
        }
      }
    }
    log(`inspect after extra views: ${okN}/${wires.length}`);
    if (bad.length) fail('inspect: wires not pickable: ' + bad.join(', '));
  }
  await p.evaluate(() => window.__sim.explode(0.8));
  await render(p);
  await p.click('#inspectPanel [data-net="5V"]');
  await shot(p, 'inspect_explode_5V');
  await p.click('#inspectPanel [data-net="SPI"]');
  await shot(p, 'inspect_spi');
  if (errors.length) fail(`[inspect] console errors: ${[...new Set(errors)].slice(0, 6).join(' | ')}`);
  await ctx.close();
}

await area('inspect', async () => {
  await inspectWires();
});
