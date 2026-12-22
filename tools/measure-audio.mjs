// Objective level check of the synthesised audio (nobody can listen here): renders 60 s of the generative music and
// every named effect with an OfflineAudioContext in headless Chrome, using the game's own graph code (site/js/audio.js),
// and computes peak / RMS dBFS, spectral centroid, DC, clicks and level stability.
//   node tools/measure-audio.mjs            (needs the static server on :8765)
import { launch } from './lib/browser.mjs';
import { ensureServer } from './lib/server.mjs';
import { SERVER } from './lib/paths.mjs';
import { pathToFileURL } from 'url';

export async function measure(browser, base = SERVER.replace('index.html', '')) {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto(base + 'index.html?test=1');
  await p.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 });
  const r = await p.evaluate(async (base) => {
    const M = await import(base + 'js/audio.js');
    const SR = 48000;
    const dbf = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
    const r1 = (x) => Math.round(x * 10) / 10;
    const mono = (buf) => {
      const a = buf.getChannelData(0),
        b = buf.numberOfChannels > 1 ? buf.getChannelData(1) : a;
      const m = new Float32Array(a.length);
      for (let i = 0; i < a.length; i++) m[i] = (a[i] + b[i]) / 2;
      return { m, a, b };
    };
    const stats = (x, from = 0, to = x.length) => {
      let pk = 0,
        s = 0,
        n = 0,
        dc = 0,
        jump = 0,
        nan = 0;
      for (let i = from; i < to; i++) {
        const v = x[i];
        if (!Number.isFinite(v)) {
          nan++;
          continue;
        }
        pk = Math.max(pk, Math.abs(v));
        s += v * v;
        dc += v;
        n++;
        if (i > from) jump = Math.max(jump, Math.abs(v - x[i - 1]));
      }
      return { peak: pk, rms: Math.sqrt(s / Math.max(1, n)), dc: dc / Math.max(1, n), jump, nan };
    };
    function fft(re, im) {
      const n = re.length;
      for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) {
          [re[i], re[j]] = [re[j], re[i]];
          [im[i], im[j]] = [im[j], im[i]];
        }
      }
      for (let len = 2; len <= n; len <<= 1) {
        const a = (-2 * Math.PI) / len;
        const wr = Math.cos(a),
          wi = Math.sin(a);
        for (let i = 0; i < n; i += len) {
          let cr = 1,
            ci = 0;
          for (let k = 0; k < len / 2; k++) {
            const ur = re[i + k],
              ui = im[i + k];
            const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci,
              vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
            re[i + k] = ur + vr;
            im[i + k] = ui + vi;
            re[i + k + len / 2] = ur - vr;
            im[i + k + len / 2] = ui - vi;
            const t = cr * wr - ci * wi;
            ci = cr * wi + ci * wr;
            cr = t;
          }
        }
      }
    }
    const centroid = (x, from, to) => {
      const N = 4096;
      let num = 0,
        den = 0;
      for (let s = from; s + N <= to; s += N * 4) {
        const re = new Float64Array(N),
          im = new Float64Array(N);
        for (let i = 0; i < N; i++) re[i] = x[s + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
        fft(re, im);
        for (let k = 1; k < N / 2; k++) {
          const mag = Math.hypot(re[k], im[k]);
          num += (mag * k * SR) / N;
          den += mag;
        }
      }
      return den ? num / den : 0;
    };
    // ---- music, 60 s, default settings (master 70 %, music 35 %)
    const T = 60;
    const oc = new OfflineAudioContext(2, T * SR, SR);
    let seed = 12345;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const A = new M.Audio();
    A.attach(oc);
    A.music.rnd = rnd;
    A.setMusicVolume(M.LEVELS.musicDefault);
    A.music.start(0);
    A.music.schedule(0, T + 1);
    const maxLive = A.music.nodeCount;
    const mb = await oc.startRendering();
    const { m, a, b } = mono(mb);
    const all = stats(m),
      body = stats(m, 5 * SR),
      L = stats(a),
      R = stats(b);
    const win = [];
    for (let t = 5; t + 5 <= T; t += 5) win.push(dbf(stats(m, t * SR, (t + 5) * SR).rms));
    const mean = dbf(body.rms);
    const music = {
      peak: r1(dbf(Math.max(L.peak, R.peak))),
      rms: r1(mean),
      centroid: Math.round(centroid(m, 5 * SR, T * SR)),
      dc: all.dc,
      maxJump: Math.round(Math.max(L.jump, R.jump) * 1000) / 1000,
      nan: all.nan + L.nan + R.nan,
      windows: win.map(r1),
      windowSpread: r1(Math.max(...win.map((w) => Math.abs(w - mean)))),
      nodesAtOnce: maxLive,
    };
    // live-node bound after 3 simulated minutes of scheduling (reap of finished voices)
    const oc2 = new OfflineAudioContext(1, SR, SR);
    const A2 = new M.Audio();
    A2.attach(oc2);
    A2.music.start(0);
    let peakNodes = 0;
    for (let t = 0; t < 180; t += 0.25) {
      A2.music.schedule(t, t + 1);
      peakNodes = Math.max(peakNodes, A2.music.nodeCount);
    }
    music.nodes3min = { peak: peakNodes, end: A2.music.nodeCount };
    // ---- every named effect, alone, default volume
    const fx = {};
    for (const name of M.EFFECTS) {
      const o = new OfflineAudioContext(2, Math.floor(1.6 * SR), SR);
      const E = new M.Audio();
      E.musicOn = false;
      E.attach(o);
      E[name]();
      const buf = await o.startRendering();
      const x = mono(buf).m;
      const s = stats(x);
      let act = 0,
        ss = 0;
      for (let i = 0; i < x.length; i++)
        if (Math.abs(x[i]) > s.peak * 0.05) {
          act++;
          ss += x[i] * x[i];
        }
      fx[name] = {
        peak: r1(dbf(s.peak)),
        rms: r1(dbf(Math.sqrt(ss / Math.max(1, act)))),
        maxJump: Math.round(s.jump * 1000) / 1000,
      };
    }
    const peaks = Object.values(fx)
      .map((e) => e.peak)
      .sort((x, y) => x - y);
    const typical = peaks[Math.floor(peaks.length / 2)];
    return { music, fx, typicalPeak: typical, musicBelowTypical: r1(typical - music.rms), levels: M.LEVELS };
  }, base);
  await ctx.close();
  // checks against the v3b targets
  const fails = [];
  const mu = r.music;
  if (!(mu.peak < -6)) fails.push(`music peak ${mu.peak} dBFS ≥ −6`);
  if (!(mu.centroid >= 300 && mu.centroid <= 1200)) fails.push(`music centroid ${mu.centroid} Hz outside 300–1200`);
  if (mu.nan || Math.abs(mu.dc) > 0.002) fails.push(`music NaN ${mu.nan} / DC ${mu.dc}`);
  if (mu.maxJump > 0.2) fails.push(`music click: jump ${mu.maxJump}`);
  if (mu.windowSpread > 6) fails.push(`music 5 s windows deviate ${mu.windowSpread} dB from the mean`);
  if (!(r.musicBelowTypical >= 14 && r.musicBelowTypical <= 18))
    fails.push(`music RMS is ${r.musicBelowTypical} dB below the typical effect peak (want 14–18)`);
  if (mu.nodes3min.peak > 46 || mu.nodes3min.end > 46) fails.push(`music node count ${JSON.stringify(mu.nodes3min)}`);
  for (const [k, e] of Object.entries(r.fx)) {
    if (e.peak > -6) fails.push(`${k} peak ${e.peak} dBFS > −6`);
  }
  if (!(r.typicalPeak >= -13 && r.typicalPeak <= -8))
    fails.push(`typical effect peak ${r.typicalPeak} dBFS outside −13…−8`);
  return { ...r, fails };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch(['--autoplay-policy=no-user-gesture-required']);
  await ensureServer();
  const r = await measure(browser);
  await browser.close();
  const M = r.music;
  console.log(
    `music (60 s, default 70 % master / 35 % music): peak ${M.peak} dBFS, RMS ${M.rms} dBFS, centroid ${M.centroid} Hz, DC ${M.dc.toExponential(1)}, max step ${M.maxJump}, NaN ${M.nan}`,
  );
  console.log(`  5 s windows (dBFS): ${M.windows.join(' ')}  → max deviation ${M.windowSpread} dB`);
  console.log(
    `  nodes: ${M.nodesAtOnce} after scheduling 60 s at once; live scheduling for 3 min → peak ${M.nodes3min.peak}, end ${M.nodes3min.end}`,
  );
  console.log(`effects (peak / RMS dBFS):`);
  for (const [k, e] of Object.entries(r.fx))
    console.log(
      `  ${k.padEnd(12)} ${String(e.peak).padStart(6)} / ${String(e.rms).padStart(6)}   max step ${e.maxJump}`,
    );
  console.log(`typical (median) effect peak ${r.typicalPeak} dBFS; music RMS sits ${r.musicBelowTypical} dB below it`);
  console.log(r.fails.length ? 'FAIL\n - ' + r.fails.join('\n - ') : 'ALL AUDIO TARGETS MET');
  process.exit(r.fails.length ? 1 : 0);
}
