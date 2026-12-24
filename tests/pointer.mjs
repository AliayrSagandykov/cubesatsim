// Real mouse interaction with every kind of action (place, solder, choose, strip, route, screw, melt, trace …).
import { area, log, fail, open, render, st, shot, markers, clickAt, hold, tool, expectAction } from './lib.mjs';

async function pointerTests() {
  const { ctx, page: p, errors } = await open('ru');
  const go = async (id) => {
    await p.evaluate((id) => {
      window.__sim.goto(id);
      window.__sim.flushCoach();
    }, id);
    await p.waitForTimeout(80);
    await p.evaluate(() => window.__sim.flushCoach());
    await render(p);
    await p.mouse.move(640, 400);
  };
  const waitOptions = async () => {
    for (let i = 0; i < 80; i++) {
      if ((await markers(p, 'a:g')).length) {
        await p.waitForTimeout(150); // v8: with the options the dialogue turns into the task card and the view is fitted to them
        return true;
      }
      await p.evaluate(() => window.__sim.tapCoach());
      await p.waitForTimeout(100);
    }
    return false;
  };

  // --- pick (ordered) + dial
  await go('intro-tools');
  for (let i = 0; i < 7; i++) {
    const m = (await markers(p, 'a:')).find((x) => x.cls.includes('target') && !x.done);
    await clickAt(p, m.x, m.y);
    await p.waitForTimeout(60);
    if (await p.evaluate(() => window.__sim.eng.ui.hb.open)) await p.click('#hbPop .hb-x');
  } // v5: each picked tool shows its handbook card
  await expectAction(p, 1, 'pick tools in order');
  const knob = await p.locator('#cardBody .knob').boundingBox();
  const cx = knob.x + knob.width / 2,
    cy = knob.y + knob.height / 2;
  await p.mouse.move(cx - 30, cy + 10);
  await p.mouse.down();
  for (let a = 200; a >= 120; a -= 8) {
    const r = (a * Math.PI) / 180;
    await p.mouse.move(cx + 34 * Math.cos(r), cy + 34 * Math.sin(r));
  }
  await p.mouse.up();
  let tries = 0;
  while (tries++ < 40) {
    const v = await p.evaluate(() => window.__sim.world.ws.flags.iron);
    if (v >= 300 && v <= 350) break;
    await p.click(v < 300 ? '#cardBody .up' : '#cardBody .dn');
  }
  await p.click('#cardBody .go');
  await expectAction(p, 2, 'dial iron temperature (drag + buttons)');

  // --- place by drag & drop, flux, press-and-hold solder (tack), align, cold-joint mistake path
  await go('solder-header');
  const g = (await markers(p, 'a:g'))[0];
  const part = await p.locator('#tray .part').first().boundingBox();
  await p.mouse.move(part.x + part.width / 2, part.y + part.height / 2);
  await p.mouse.down();
  await p.mouse.move(part.x + 40, part.y - 40, { steps: 5 });
  await p.mouse.move(g.x, g.y, { steps: 8 });
  await p.mouse.up();
  await render(p);
  await expectAction(p, 1, 'place header by drag and drop');
  let j = (await markers(p, 'a:0'))[0];
  await tool(p, 3);
  await hold(p, j.x, j.y, 400, 50); // solder fed before the joint is hot → cold joint
  let mk = await p.evaluate(() => Object.values(window.__sim.state.guided.mistakes).flat().length);
  if (mk < 1) fail('pointer: cold-joint mistake not detected');
  else log('  ok early feed → cold joint caught');
  j = (await markers(p, 'a:0'))[0];
  await hold(p, j.x, j.y, 1250); // released while the solder is still flowing → cold
  if (!(await p.evaluate(() => window.__sim.world.ws.joint.mj_bmp[0] === 'cold')))
    fail('pointer: early release not cold');
  else log('  ok released before the cone formed → cold joint');
  j = (await markers(p, 'a:0'))[0];
  await hold(p, j.x, j.y, 2300); // ≈2 s of contact (solder in the other hand)
  await expectAction(p, 2, 'press-and-hold solder, about 2 s, auto-feed');
  const al = (await markers(p, 'a:'))[0];
  await clickAt(p, al.x, al.y);
  await expectAction(p, 3, 'align header (pick with iron)');
  for (let k = 0; k < 5; k++) {
    const m = (await markers(p, 'a:')).filter((x) => !x.done)[0];
    await hold(p, m.x, m.y, 2300);
  }
  if (await p.locator('#coach .c-objact:not([hidden])').count()) fail('pointer: BMP280 header offered a time-skip');
  else log('  ok BMP280 header soldered fully by hand (no skip)');
  await expectAction(p, 4, 'solder remaining pins');

  // --- choice: question first, shuffled options, wrong → «Понял» gate, second wrong → coach reveals, flip, time-skip
  await p.evaluate(() => {
    window.__sim.goto('solder-esp32');
  });
  await p.evaluate(() => window.__sim.tapCoach());
  await p.waitForTimeout(700);
  await render(p);
  const early = await markers(p, 'a:g');
  const cz = await p.evaluate(() => window.__sim.coach);
  if (early.length) fail('pointer: options clickable before the question');
  else log('  ok options hidden while the coach asks: «' + cz.text.slice(0, 50) + '…»');
  if (!(await waitOptions())) fail('pointer: options never appeared');
  await render(p);
  let gh = await markers(p, 'a:g');
  let wrong = gh.find((m) => m.text.includes('центр'));
  await clickAt(p, wrong.x, wrong.y);
  await p.waitForTimeout(150);
  let co = await p.evaluate(() => window.__sim.coach);
  if (!co.blocking) fail('pointer: wrong choice did not gate');
  else log('  ok wrong choice → explanation with «Понял» gate');
  await shot(p, 'v2_gate');
  if ((await markers(p, 'a:g')).length) fail('pointer: options still clickable under the gate');
  await p.click('#coach .c-ok');
  await render(p);
  if (!(await waitOptions())) fail('pointer: options not back after «Понял»');
  gh = await markers(p, 'a:g');
  wrong = gh.find((m) => m.text.includes('центр'));
  await clickAt(p, wrong.x, wrong.y);
  await p.waitForTimeout(150);
  await p.click('#coach .c-ok');
  await waitOptions();
  await render(p);
  gh = await markers(p, 'a:g');
  const rev = gh.find((m) => m.cls.includes('reveal'));
  if (!rev || !rev.text.includes('края')) fail('pointer: second wrong pick did not reveal the right option');
  else log('  ok second wrong pick → coach marks the right option');
  await shot(p, 'v2_reveal');
  await clickAt(p, rev.x, rev.y);
  await render(p);
  await expectAction(p, 1, 'place ESP32 by choice');
  await p.click('#cardBody .btn.primary');
  await render(p);
  await expectAction(p, 2, 'flip board (button)');
  await tool(p, 3);
  await p.waitForTimeout(1500);
  await render(p); // let the camera settle after the flip before reading marker positions
  for (let k = 0; k < 3; k++) {
    const m = (await markers(p, 'a:')).filter((x) => !x.done)[0];
    await hold(p, m.x, m.y, 2500);
    await p.waitForTimeout(200);
  }
  await render(p);
  if (!(await p.locator('#coach .c-objact:not([hidden])').count()))
    fail('pointer: no time-skip offered after 3 hand joints');
  else log('  ok time-skip offered after 3 hand joints');
  await p.click('#coach .c-objact:not([hidden])');
  await p.waitForTimeout(900);
  await render(p);
  const ff = await p.evaluate(() => ({
    vis: !document.getElementById('ffwd').classList.contains('hidden'),
    txt: document.getElementById('ffwd').textContent,
  }));
  if (!ff.vis || !/\d+ \/ 30/.test(ff.txt)) fail('pointer: fast-forward overlay missing');
  else log('  ok fast-forward overlay: ' + ff.txt.replace(/\s+/g, ' '));
  await shot(p, 'v2_timeskip');
  await p.waitForTimeout(3500);
  await render(p);
  if ((await st(p)).actionIdx < 3) fail('pointer: time-skip did not finish the row');
  else log('  ok time-skip finished: «' + (await p.evaluate(() => window.__sim.coach.text)) + '»');

  // --- strip, twist + tin, route (wrong polarity then right), solder
  await go('solder-power');
  await tool(p, 5);
  for (const m of await markers(p, 'a:')) await clickAt(p, m.x, m.y);
  await expectAction(p, 1, 'strip wire ends');
  await tool(p, 1);
  for (const m of await markers(p, 'a:')) await clickAt(p, m.x, m.y);
  await tool(p, 3);
  for (let k = 0; k < 2; k++) {
    const m = (await markers(p, 'a:')).filter((x) => !x.done)[0];
    await hold(p, m.x, m.y, 2300);
  }
  await expectAction(p, 2, 'twist and tin');
  await tool(p, 1);
  let rm = await markers(p, 'a:');
  const wEnd = rm.find((m) => m.id === 'a:w0');
  const dGnd = rm.find((m) => m.id === 'a:d:b1_GND');
  const d5 = rm.find((m) => m.id === 'a:d:b1_+5V');
  await clickAt(p, wEnd.x, wEnd.y);
  await clickAt(p, dGnd.x, dGnd.y);
  const lm = await p.evaluate(() => window.__sim.state.guided.mistakes.solder || []);
  if (!lm.includes('m.polarity')) fail('pointer: polarity mistake not caught');
  else log('  ok red wire to GND refused');
  rm = await markers(p, 'a:');
  await clickAt(p, rm.find((m) => m.id === 'a:w0').x, rm.find((m) => m.id === 'a:w0').y);
  await clickAt(p, d5.x, d5.y);
  rm = await markers(p, 'a:');
  await clickAt(p, rm.find((m) => m.id === 'a:w1').x, rm.find((m) => m.id === 'a:w1').y);
  rm = await markers(p, 'a:');
  await clickAt(p, rm.find((m) => m.id === 'a:d:b1_GND').x, rm.find((m) => m.id === 'a:d:b1_GND').y);
  await p.waitForTimeout(700);
  await render(p);
  await expectAction(p, 3, 'route wires to pads');

  // --- screw (hold to drive)
  await go('frame-board1');
  await p.evaluate(() => {
    window.__sim.completeAction();
    window.__sim.completeAction();
  });
  await render(p);
  await tool(p, 7);
  for (let k = 0; k < 4; k++) {
    const m = (await markers(p, 'a:')).filter((x) => !x.done)[0];
    await hold(p, m.x, m.y, 1000);
  }
  await p.waitForTimeout(400);
  await render(p);
  const sf = await st(p);
  if (!sf.stepDone) fail('pointer: screws not driven');
  else log('  ok screws driven by hold');

  // --- criss-cross order check
  await go('case-top');
  await p.evaluate(() => {
    window.__sim.completeAction();
    window.__sim.completeAction();
  });
  await render(p);
  await tool(p, 7);
  let sc = await markers(p, 'a:');
  await hold(p, sc[0].x, sc[0].y, 1000);
  sc = await markers(p, 'a:');
  await hold(p, sc[1].x, sc[1].y, 1000);
  const cm = await p.evaluate(() => window.__sim.state.guided.mistakes.case || []);
  if (!cm.includes('m.crisscross')) fail('pointer: criss-cross not enforced');
  else log('  ok adjacent screw refused (criss-cross)');
  for (const k of [2, 1, 3]) {
    sc = await markers(p, 'a:');
    await hold(p, sc[k].x, sc[k].y, 1000);
  }
  await p.waitForTimeout(400);
  await render(p);
  if ((await st(p)).actionIdx < 3) fail('pointer: criss-cross screws not complete');
  else log('  ok criss-cross screws');

  // --- melt + insert while hot
  await go('bottom-melt');
  await tool(p, 3);
  const hm = (await markers(p, 'a:'))[0];
  await hold(p, hm.x, hm.y, 2700);
  await p.click('#cardBody .btn.primary');
  await p.waitForTimeout(100);
  await render(p);
  await expectAction(p, 1, 'melt hole and insert jack while hot');

  // --- pot rotation (drag in a circle) + nudge + confirm
  await go('battery-volt');
  await p.evaluate(() => window.__sim.completeAction());
  await render(p);
  await tool(p, 7); // v3: input wires pressed first
  const pot = (await markers(p, 'a:pot'))[0];
  const v0 = await p.evaluate(() => window.__sim.state.volt);
  await p.mouse.move(pot.x + 60, pot.y);
  await p.mouse.down();
  for (let turn = 0; turn < 4; turn++)
    for (let a = 0; a <= 360; a += 20) {
      const r = (a * Math.PI) / 180;
      await p.mouse.move(pot.x + 60 * Math.cos(r), pot.y + 60 * Math.sin(r));
    }
  await p.mouse.up();
  const v1 = await p.evaluate(() => window.__sim.state.volt);
  if (!(v1 < v0 - 0.5)) fail(`pointer: pot rotation did not lower the voltage (${v0} → ${v1})`);
  else log(`  ok pot rotation ${v0} → ${v1}`);
  for (let k = 0; k < 200; k++) {
    const v = await p.evaluate(() => window.__sim.state.volt);
    if (v >= 4.9 && v <= 4.99) break;
    await p.click(v > 5.3 ? '#cardBody .lo2' : v > 4.99 ? '#cardBody .lo' : '#cardBody .hi');
  }
  await p.click('#cardBody .go');
  await render(p);
  if ((await st(p)).actionIdx < 2) fail('pointer: voltage confirm');
  else log('  ok voltage set and confirmed');

  // --- insertCell (wrong orientation refused, flip, insert)
  await go('battery-cells');
  let sl = await markers(p, 'a:slot');
  const cell = p.locator('#tray .part').first();
  await cell.click();
  await clickAt(p, sl[0].x, sl[0].y);
  const bm = await p.evaluate(() => window.__sim.state.guided.mistakes.battery || []);
  if (!bm.includes('m.cellWrong')) fail('pointer: reversed cell not refused');
  else log('  ok reversed cell refused');
  await p.locator('#tray .part .flip').first().click();
  await clickAt(p, sl[0].x, sl[0].y);
  for (const k of [1, 2]) {
    const items = p.locator('#tray .part:not(.used)');
    await items.first().click();
    sl = await markers(p, 'a:slot');
    const need = await p.evaluate((k) => window.__sim.world.get('cell' + (k + 1)) && ['bottom', 'top', 'bottom'][k], k);
    const pol = await items.first().locator('.pol').textContent();
    if ((need === 'bottom') !== pol.includes('+')) await items.first().locator('.flip').click();
    await clickAt(p, sl[k].x, sl[k].y);
  }
  await expectAction(p, 1, 'insert three cells by polarity');

  // --- connect jumpers (wrong label refused, 3 by hand, rest by button)
  await go('case-jumpers');
  let pm = await markers(p, 'a:');
  const src = (l) => pm.find((m) => m.id === 'a:s:' + l),
    dst = (l) => pm.find((m) => m.id === 'a:d:' + l);
  await clickAt(p, src('+5V').x, src('+5V').y);
  await clickAt(p, dst('GND').x, dst('GND').y);
  if (!(await p.evaluate(() => window.__sim.state.guided.mistakes.case || [])).includes('m.wrongPin'))
    fail('pointer: mismatched jumper not refused');
  else log('  ok mismatched jumper refused');
  for (const l of ['+5V', '3V3', 'GND']) {
    pm = await markers(p, 'a:');
    await clickAt(p, src(l).x, src(l).y);
    pm = await markers(p, 'a:');
    await clickAt(p, dst(l).x, dst(l).y);
  }
  const n3 = await p.evaluate(
    () => Object.entries(window.__sim.world.ws.wire).filter(([k, v]) => k.startsWith('j2_') && v).length,
  );
  if (n3 !== 3) fail(`pointer: expected 3 jumpers, got ${n3}`);
  else log('  ok 3 jumpers pin to pin');
  await p.click('text=' + 'Подключить остальные так же');
  await p.waitForTimeout(2000);
  await render(p);
  await expectAction(p, 1, 'connect the rest button');

  // --- toggle with guard (switch ON → USB refused), unplug
  await go('case-usb');
  let tm = await markers(p, 'a:');
  await p.locator('#cardBody .swbtn').nth(1).click();
  await render(p);
  tm = await markers(p, 'a:');
  const usb = tm.find((m) => m.id === 'a:usb');
  await clickAt(p, usb.x, usb.y);
  if (!(await p.evaluate(() => window.__sim.state.guided.mistakes.case || [])).includes('m.usbOn'))
    fail('pointer: USB with switch ON not refused');
  else log('  ok USB refused while switched on');
  await p.locator('#cardBody .swbtn').nth(0).click();
  await render(p);
  tm = await markers(p, 'a:');
  await clickAt(p, tm.find((m) => m.id === 'a:usb').x, tm.find((m) => m.id === 'a:usb').y);
  await p.waitForTimeout(400);
  await render(p);
  if (!(await st(p)).stepDone) fail('pointer: usb plug');
  else log('  ok USB plugged in (switch off); unplug happens after the USB test');

  // --- trace by hover
  await go('battery-trace');
  for (const m of await markers(p, 'a:')) {
    if (!m.id.match(/^a:\d+$/)) continue;
    await p.mouse.move(m.x, m.y);
    await render(p);
  }
  await p.waitForTimeout(800);
  await render(p);
  if (!(await st(p)).stepDone) fail('pointer: trace by hover');
  else log('  ok trace every wire by hover');

  // --- diagram blocks + ticks
  await go('battery-chain');
  for (const b of await p.locator('#cardBody .blk').all()) await b.click();
  if ((await st(p)).actionIdx < 1) fail('pointer: diagram blocks');
  else log('  ok power-chain blocks');
  await go('battery-rules');
  for (let k = 0; k < 4; k++) await p.locator('#cardBody .ticks button').nth(k).click();
  if ((await st(p)).actionIdx < 1) fail('pointer: rule ticks');
  else log('  ok rules ticked');

  // --- route through the plate (frame) + tug test pick on wires
  await go('battery-jack');
  rm = await markers(p, 'a:');
  await clickAt(p, rm.find((m) => m.id === 'a:w0').x, rm.find((m) => m.id === 'a:w0').y);
  rm = await markers(p, 'a:');
  await clickAt(p, rm.find((m) => m.id === 'a:d:jack_+').x, rm.find((m) => m.id === 'a:d:jack_+').y);
  rm = await markers(p, 'a:');
  await clickAt(p, rm.find((m) => m.id === 'a:w1').x, rm.find((m) => m.id === 'a:w1').y);
  rm = await markers(p, 'a:');
  await clickAt(p, rm.find((m) => m.id === 'a:d:jack_-').x, rm.find((m) => m.id === 'a:d:jack_-').y);
  await p.waitForTimeout(700);
  await render(p);
  await tool(p, 7);
  for (let k = 0; k < 2; k++) {
    const m = (await markers(p, 'a:')).filter((x) => !x.done)[0];
    await hold(p, m.x, m.y, 1000);
  }
  await p.waitForTimeout(400);
  await render(p);
  await tool(p, 1);
  for (const m of await markers(p, 'a:')) await clickAt(p, m.x, m.y);
  await p.waitForTimeout(400);
  await render(p);
  if (!(await st(p)).stepDone) fail('pointer: jack route/screw/tug');
  else log('  ok jack: route + screw + tug');

  // --- power on (toggle) → flow animation
  await go('wrap-power');
  tm = await markers(p, 'a:');
  await clickAt(p, tm[0].x, tm[0].y);
  await p.waitForTimeout(800);
  await render(p);
  const pw = await st(p);
  if (!pw.powered) fail('pointer: power on');
  else log('  ok power on');
  await shot(p, 'pointer_power_on');

  if (errors.length) fail(`[pointer] console errors: ${[...new Set(errors)].slice(0, 6).join(' | ')}`);
  await ctx.close();
}

await area('pointer', async () => {
  await pointerTests();
});
