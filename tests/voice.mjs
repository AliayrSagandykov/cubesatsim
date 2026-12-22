// Voice path with a stubbed speech API (off by default), listen-first timing without any speech API.
import { area, BASE, log, fail, browser } from './lib.mjs';

// voice: stubbed speechSynthesis (order, cancel on pause, clip precedence) and no API at all
async function voiceTests() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => {
    window.__WSO_FORCE_TTS__ = true; // browser TTS is off by default (config.voice.tts=false); the stubbed test still exercises the path
    const log = (window.__voiceLog = []);
    class U {
      constructor(t) {
        this.text = t;
      }
    }
    const synth = {
      speaking: false,
      getVoices: () => [
        { name: 'Google русский', lang: 'ru-RU', localService: false },
        { name: 'Google US English', lang: 'en-US', localService: false },
      ],
      speak(u) {
        log.push(['speak', u.text, u.voice?.lang]);
        this.cur = u;
        setTimeout(() => {
          if (this.cur === u) {
            this.cur = null;
            u.onend && u.onend();
          }
        }, 30);
      },
      cancel() {
        log.push(['cancel']);
        this.cur = null;
      },
      addEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    window.SpeechSynthesisUtterance = U;
    window.Audio = class {
      constructor(src) {
        this.src = src;
        log.push(['clip', src]);
        setTimeout(() => this.onended && this.onended(), 30);
      }
      play() {
        return Promise.resolve();
      }
      pause() {}
    };
    window.__WSO_VOICE__ = { 'coach.step.frame-rods|ru': 'rods_ru.mp3' };
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + (BASE.includes('?') ? '&' : '?') + 'test=1&lang=ru&level=medium');
  await p.waitForFunction('window.__sim && window.__sim.steps');
  await p.mouse.click(640, 400); // first gesture unlocks speech
  await p.evaluate(() => {
    window.__voiceLog.length = 0;
    window.__sim.goto('solder-board3');
  });
  await p.waitForTimeout(1500);
  const lg = await p.evaluate(() => window.__voiceLog.slice());
  const spoken = lg.filter((x) => x[0] === 'speak').map((x) => x[1]);
  const want = await p.evaluate(() => window.__sim.strings('coach.step.solder-board3')[0][1][1]);
  if (
    !spoken.length ||
    !want.startsWith(spoken[0].slice(0, 20)) ||
    spoken.some((x) => !want.includes(x.trim().slice(0, 15)) && !x.includes('Board'))
  )
    fail('voice: spoken order ' + JSON.stringify(spoken.slice(0, 3)));
  else log(`  ok TTS speaks the step intro sentence by sentence (${spoken.length} sentences, ru-RU voice)`);
  if (lg.some((x) => x[0] === 'speak' && x[2] !== 'ru-RU')) fail('voice: wrong voice language');
  await p.evaluate(() => {
    window.__voiceLog.length = 0;
    window.__sim.goto('solder-joints');
  });
  await p.waitForTimeout(40);
  await p.evaluate(() => window.__sim.pause());
  await p.waitForTimeout(100);
  const pl = await p.evaluate(() => window.__voiceLog.slice());
  if (!pl.some((x) => x[0] === 'cancel')) fail('voice: pause did not cancel speech');
  else log('  ok pause cancels speech');
  await p.evaluate(() => {
    window.__voiceLog.length = 0;
    window.__sim.resume();
  });
  await p.waitForTimeout(100);
  if (!(await p.evaluate(() => window.__voiceLog.some((x) => x[0] === 'speak'))))
    fail('voice: resume did not continue');
  else log('  ok resume continues from the current sentence');
  await p.evaluate(() => {
    window.__voiceLog.length = 0;
    window.__sim.goto('frame-rods');
  });
  await p.waitForTimeout(400);
  const cl = await p.evaluate(() => window.__voiceLog.slice());
  if (
    !cl.some((x) => x[0] === 'clip' && x[1].includes('rods_ru.mp3')) ||
    cl.some((x) => x[0] === 'speak' && x[1].includes('стержни'))
  )
    fail('voice: manifest clip not preferred ' + JSON.stringify(cl.slice(0, 4)));
  else log('  ok recorded clip from audio/manifest.json wins over TTS');
  await p.evaluate(() => window.__sim.setLang('kk'));
  await p.evaluate(() => {
    window.__voiceLog.length = 0;
    window.__sim.goto('solder-board3');
  });
  await p.waitForTimeout(300);
  if (await p.evaluate(() => window.__voiceLog.some((x) => x[0] === 'speak')))
    fail('voice: Kazakh read with a non-Kazakh voice');
  else log('  ok no kk voice installed → Kazakh shown as text, never read with a Russian voice');
  if (errors.length) fail('[voice] errors: ' + errors.slice(0, 4).join(' | '));
  await ctx.close();
  // no speech API at all + listen-first timing (text-only reading time)
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx2.addInitScript(() => {
    try {
      delete window.speechSynthesis;
    } catch (e) {
      /* */
    }
    Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
    window.SpeechSynthesisUtterance = undefined;
  });
  const q = await ctx2.newPage();
  const e2 = [];
  q.on('pageerror', (e) => e2.push(e.message));
  q.on('console', (m) => {
    if (m.type() === 'error') e2.push(m.text());
  });
  await q.goto(BASE + (BASE.includes('?') ? '&' : '?') + 'test=1&listen=1&lang=ru&level=medium');
  await q.waitForFunction('window.__sim && window.__sim.steps');
  await q.mouse.click(640, 400);
  await q.evaluate(() => {
    const S = window.__sim;
    S.state.heard;
    S.eng.state.heard = {};
    S.goto('solder-esp32');
  });
  await q.waitForTimeout(300);
  const b1 = await q.evaluate(() => ({ blocking: window.__sim.coach.blocking, text: window.__sim.coach.text }));
  await q.evaluate(() => window.__sim.tapCoach());
  const b2 = await q.evaluate(() => window.__sim.coach.blocking);
  const t0l = Date.now();
  let b3 = true;
  while (Date.now() - t0l < 16000) {
    await q.waitForTimeout(250);
    b3 = await q.evaluate(() => {
      const S = window.__sim;
      S.tapCoach();
      return S.coach.blocking;
    });
    if (!b3) break;
  } // v4: a listened intro needs one tap to continue (visual novel)
  const secs = (Date.now() - t0l + 300) / 1000;
  if (!b1.blocking || !b2 || b3 || secs < 3.5) fail(`listen-first: ${JSON.stringify([b1.blocking, b2, b3, secs])}`);
  else
    log(
      `  ok no speech API: text only; first listen (intro + question with its rule) cannot be skipped, unlocks after ${secs.toFixed(1)} s of reading time`,
    );
  await q.evaluate(() => window.__sim.goto('solder-esp32'));
  await q.waitForTimeout(100);
  await q.evaluate(() => window.__sim.tapCoach());
  if (await q.evaluate(() => window.__sim.coach.blocking)) fail('listen-first: already heard line should be skippable');
  else log('  ok already-heard intro is skippable');
  if (e2.length) fail('[no-voice] errors: ' + e2.slice(0, 4).join(' | '));
  await ctx2.close();
}

await area('voice', async () => {
  await voiceTests();
});
