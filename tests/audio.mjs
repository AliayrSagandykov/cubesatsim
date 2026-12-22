// Sound unlock, music on/off/volume, pause, persistence, no AudioContext, and measured levels of music and effects.
import { area, BASE, log, fail, browser, st } from './lib.mjs';
import { ensureServer, SERVER } from './lib.mjs';
import { measure } from '../tools/measure-audio.mjs';
async function audioTests() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  const url = BASE + (BASE.includes('?') ? '&' : '?') + 'lang=ru';
  await p.goto(url);
  await p.waitForFunction('window.__sim');
  await p.waitForTimeout(400);
  const A = () =>
    p.evaluate(() => {
      const a = window.__sim.eng.audio;
      return {
        st: a.ctx?.state || null,
        music: a.musicPlaying,
        fade: a.music ? a.music.fade.gain.value : null,
        bus: a.bus ? a.bus.music.gain.value : null,
        nodes: a.music?.nodeCount ?? 0,
        keep: a.keep ? !a.keep.paused : null,
      };
    });
  let a = await A();
  if (a.st) fail('audio: context created before any gesture');
  await p.click('#mSettings'); // a plain HTML button, not the canvas
  await p.waitForTimeout(3400);
  a = await A();
  if (a.st !== 'running' || !a.music || a.fade < 0.99)
    fail('audio: not unlocked / music not faded in after a button click ' + JSON.stringify(a));
  else
    log(
      `  ok context unlocked by a plain button click; music faded in (fade ${a.fade.toFixed(2)}, ${a.nodes} music nodes); silent keep-alive <audio> playing: ${a.keep}`,
    );
  // music toggle + slider in settings, persisted
  await p.uncheck('#setMusic');
  await p.waitForTimeout(1700);
  a = await A();
  if (a.music || a.fade > 0.01) fail('audio: music toggle off did not stop the music ' + JSON.stringify(a));
  else log('  ok music toggle off → fades out');
  await p.check('#setMusic');
  await p.locator('#setMusicVol').fill('60');
  await p.waitForTimeout(600);
  a = await A();
  const busWant = 0.6 * (await p.evaluate(() => window.__sim.eng.audio.levels.musicMax));
  if (!a.music || Math.abs(a.bus - busWant) > 0.02) fail('audio: music volume slider ' + JSON.stringify(a));
  else log(`  ok music back on; slider 60 % → music bus gain ${a.bus.toFixed(2)}`);
  await p.click('#setClose');
  await p.reload();
  await p.waitForFunction('window.__sim');
  await p.waitForTimeout(300);
  const saved = await p.evaluate(() => ({
    m: window.__sim.state.settings.music,
    v: window.__sim.state.settings.musicVolume,
  }));
  if (saved.m !== true || Math.abs(saved.v - 0.6) > 0.001)
    fail('audio: music settings not persisted ' + JSON.stringify(saved));
  else log('  ok music on + 60 % persisted across reload');
  // pause → music gain to 0; resume → back
  await p.keyboard.press('Tab');
  await p.click('#mNew');
  await p.click('.lvcard[data-lv="medium"]');
  await p.waitForTimeout(3300);
  await p.evaluate(() => window.__sim.pause());
  await p.waitForTimeout(1700);
  const ap = await A();
  await p.evaluate(() => window.__sim.resume());
  await p.waitForTimeout(3300);
  const ar = await A();
  if (ap.music || ap.fade > 0.01 || ap.keep || !ar.music || ar.fade < 0.99)
    fail(`audio: pause/resume ${JSON.stringify([ap, ar])}`);
  else log('  ok pause → music gain 0 (keep-alive stopped); resume → music back');
  // the top-bar sound button mutes everything (music included) and shows the muted state
  await p.click('#btnSound');
  await p.waitForTimeout(1700);
  const am = await A();
  const pressed = await p.getAttribute('#btnSound', 'aria-pressed');
  if (am.music || pressed !== 'false') fail('audio: sound button did not mute ' + JSON.stringify([am, pressed]));
  else log('  ok top-bar sound button mutes effects and music (aria-pressed=false, muted icon)');
  await p.click('#btnSound');
  // no node leak: advance the live scheduler through 3 simulated minutes
  const nodes = await p.evaluate(() => {
    const m = window.__sim.eng.audio.music;
    const t0 = window.__sim.eng.audio.ctx.currentTime;
    let pk = 0;
    for (let t = 0; t < 180; t += 0.25) {
      m.schedule(t0 + t, t0 + t + 1);
      pk = Math.max(pk, m.nodeCount);
    }
    return { pk, end: m.nodeCount };
  });
  if (nodes.pk > 46) fail('audio: music node count grows ' + JSON.stringify(nodes));
  else log(`  ok 3 simulated minutes of scheduling: at most ${nodes.pk} music nodes alive (no leak)`);
  if (errors.length) fail('[audio] errors: ' + [...new Set(errors)].slice(0, 4).join(' | '));
  await ctx.close();
  // no AudioContext at all → zero errors
  const c2 = await browser.newContext();
  await c2.addInitScript(() => {
    window.AudioContext = undefined;
    window.webkitAudioContext = undefined;
  });
  const q = await c2.newPage();
  const e2 = [];
  q.on('pageerror', (e) => e2.push(e.message));
  q.on('console', (m) => {
    if (m.type() === 'error') e2.push(m.text());
  });
  await q.goto(BASE + (BASE.includes('?') ? '&' : '?') + 'test=1&lang=ru');
  await q.waitForFunction('window.__sim && window.__sim.steps');
  await q.mouse.click(640, 400);
  await q.evaluate(() => {
    const S = window.__sim;
    S.goto('solder-header');
    S.completeStep();
    S.pause();
    S.resume();
    S.eng.audio.zap();
    S.eng.audio.melody();
  });
  if (e2.length) fail('audio: errors without AudioContext: ' + e2.slice(0, 3).join(' | '));
  else log('  ok AudioContext undefined → game runs with zero errors');
  await c2.close();
  // offline measurements (OfflineAudioContext renders of the music and every effect)
  // the measurement imports site/js/audio.js, so it always runs on the local server
  await ensureServer();
  const r = await measure(browser, SERVER.replace(/index\.html.*$/, ''));
  log(
    `  music: peak ${r.music.peak} dBFS, RMS ${r.music.rms} dBFS, centroid ${r.music.centroid} Hz, max step ${r.music.maxJump}, 5 s windows ±${r.music.windowSpread} dB; typical effect peak ${r.typicalPeak} dBFS, music ${r.musicBelowTypical} dB below`,
  );
  for (const f of r.fails) fail('audio measure: ' + f);
}

await area('audio', async () => {
  await audioTests();
});
